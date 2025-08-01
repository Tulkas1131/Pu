import React, { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { 
  ArticuloInventario, 
  inventarioRepositorio,
  LoteProduccion,
  lotesRepositorio
} from './repositorios';

// Tipos de datos
type EstadoLote = 'Planificación' | 'Cocción' | 'Fermentación' | 'Maduración' | 'Envasado' | 'Finalizado' | 'Cancelado';

interface DbContextType {
  // Estados
  articulosInventario: ArticuloInventario[];
  lotesProduccion: LoteProduccion[];
  cargando: boolean;
  error: string | null;
  
  // Operaciones de inventario
  agregarArticuloInventario: (articulo: Omit<ArticuloInventario, 'id' | 'fecha_creacion'>) => Promise<void>;
  actualizarArticuloInventario: (id: string, cambios: Partial<ArticuloInventario>) => Promise<void>;
  eliminarArticuloInventario: (id: string) => Promise<void>;
  ajustarStock: (id: string, cantidad: number) => Promise<void>;
  
  // Operaciones de lotes
  agregarLote: (lote: Omit<LoteProduccion, 'id' | 'fecha_creacion'>) => Promise<void>;
  actualizarLote: (id: string, cambios: Partial<LoteProduccion>) => Promise<void>;
  eliminarLote: (id: string) => Promise<void>;
  cambiarEstadoLote: (id: string, nuevoEstado: EstadoLote, notas?: string) => Promise<{exito: boolean; mensaje?: string}>;
  
  // Métodos de utilidad
  obtenerArticuloPorId: (id: string) => ArticuloInventario | undefined;
  obtenerLotePorId: (id: string) => LoteProduccion | undefined;
  obtenerLotesPorEstado: (estado: EstadoLote) => LoteProduccion[];
  obtenerArticulosPorCategoria: (categoria: string) => ArticuloInventario[];
  obtenerArticulosBajoStock: () => ArticuloInventario[];
}

// Crear el contexto
const DbContext = createContext<DbContextType | undefined>(undefined);

// Proveedor del contexto
export const DbProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [articulos, setArticulos] = useState<ArticuloInventario[]>([]);
  const [lotes, setLotes] = useState<LoteProduccion[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar datos iniciales
  useEffect(() => {
    const cargarDatosIniciales = async () => {
      try {
        setCargando(true);
        // Cargar datos en paralelo
        const [articulosData, lotesData] = await Promise.all([
          inventarioRepositorio.obtenerTodos(),
          lotesRepositorio.obtenerTodos()
        ]);
        
        setArticulos(articulosData);
        setLotes(lotesData);
        setError(null);
      } catch (err) {
        console.error('Error al cargar datos iniciales:', err);
        setError('Error al cargar los datos. Por favor, intente recargar la página.');
      } finally {
        setCargando(false);
      }
    };

    cargarDatosIniciales();
  }, []);

  // Operaciones de inventario
  const agregarArticuloInventario = async (articulo: Omit<ArticuloInventario, 'id' | 'fecha_creacion'>) => {
    try {
      const nuevoArticulo = await inventarioRepositorio.crear(articulo);
      setArticulos(prev => [...prev, nuevoArticulo]);
    } catch (err) {
      console.error('Error al agregar artículo:', err);
      throw new Error('No se pudo agregar el artículo');
    }
  };

  const actualizarArticuloInventario = async (id: string, cambios: Partial<ArticuloInventario>) => {
    try {
      const articuloActualizado = await inventarioRepositorio.actualizar(id, cambios);
      if (articuloActualizado) {
        setArticulos(prev => 
          prev.map(a => a.id === id ? { ...a, ...articuloActualizado } : a)
        );
      }
    } catch (err) {
      console.error('Error al actualizar artículo:', err);
      throw new Error('No se pudo actualizar el artículo');
    }
  };

  const eliminarArticuloInventario = async (id: string) => {
    try {
      const exito = await inventarioRepositorio.eliminar(id);
      if (exito) {
        setArticulos(prev => prev.filter(a => a.id !== id));
      }
    } catch (err) {
      console.error('Error al eliminar artículo:', err);
      throw new Error('No se pudo eliminar el artículo');
    }
  };

  const ajustarStock = async (id: string, cantidad: number) => {
    try {
      const articuloActualizado = await inventarioRepositorio.ajustarStock(id, cantidad);
      if (articuloActualizado) {
        setArticulos(prev => 
          prev.map(a => a.id === id ? articuloActualizado : a)
        );
      }
    } catch (err) {
      console.error('Error al ajustar stock:', err);
      throw err; // Re-lanzar para manejar en el componente
    }
  };

  // Operaciones de lotes
  const agregarLote = async (lote: Omit<LoteProduccion, 'id' | 'fecha_creacion'>) => {
    try {
      const nuevoLote = await lotesRepositorio.crear(lote);
      setLotes(prev => [...prev, nuevoLote]);
    } catch (err) {
      console.error('Error al agregar lote:', err);
      throw new Error('No se pudo agregar el lote');
    }
  };

  const actualizarLote = async (id: string, cambios: Partial<LoteProduccion>) => {
    try {
      const loteActualizado = await lotesRepositorio.actualizar(id, cambios);
      if (loteActualizado) {
        setLotes(prev => 
          prev.map(l => l.id === id ? { ...l, ...loteActualizado } : l)
        );
      }
    } catch (err) {
      console.error('Error al actualizar lote:', err);
      throw new Error('No se pudo actualizar el lote');
    }
  };

  const eliminarLote = async (id: string) => {
    try {
      const exito = await lotesRepositorio.eliminar(id);
      if (exito) {
        setLotes(prev => prev.filter(l => l.id !== id));
      }
    } catch (err) {
      console.error('Error al eliminar lote:', err);
      throw new Error('No se pudo eliminar el lote');
    }
  };

  const cambiarEstadoLote = async (id: string, nuevoEstado: EstadoLote, notas?: string) => {
    try {
      // Validar el cambio de estado
      const validacion = lotesRepositorio.validarCambioEstado(id, nuevoEstado);
      if (!validacion.valido) {
        return { exito: false, mensaje: validacion.mensaje };
      }

      // Actualizar el estado
      const loteActualizado = await lotesRepositorio.actualizarEstado(id, nuevoEstado, notas);
      if (loteActualizado) {
        setLotes(prev => 
          prev.map(l => l.id === id ? loteActualizado : l)
        );
        return { exito: true };
      }
      
      return { exito: false, mensaje: 'No se pudo actualizar el estado del lote' };
    } catch (err) {
      console.error('Error al cambiar estado del lote:', err);
      return { exito: false, mensaje: 'Error al cambiar el estado del lote' };
    }
  };

  // Métodos de utilidad
  const obtenerArticuloPorId = (id: string) => {
    return articulos.find(a => a.id === id);
  };

  const obtenerLotePorId = (id: string) => {
    return lotes.find(l => l.id === id);
  };

  const obtenerLotesPorEstado = (estado: EstadoLote) => {
    return lotes.filter(l => l.estado === estado);
  };

  const obtenerArticulosPorCategoria = (categoria: string) => {
    return articulos.filter(a => a.categoria === categoria);
  };

  const obtenerArticulosBajoStock = () => {
    return articulos.filter(a => a.cantidad_en_stock <= a.nivel_minimo_stock);
  };

  // Valor del contexto
  const valorContexto: DbContextType = {
    articulosInventario: articulos,
    lotesProduccion: lotes,
    cargando,
    error,
    
    // Inventario
    agregarArticuloInventario,
    actualizarArticuloInventario,
    eliminarArticuloInventario,
    ajustarStock,
    
    // Lotes
    agregarLote,
    actualizarLote,
    eliminarLote,
    cambiarEstadoLote,
    
    // Utilidades
    obtenerArticuloPorId,
    obtenerLotePorId,
    obtenerLotesPorEstado,
    obtenerArticulosPorCategoria,
    obtenerArticulosBajoStock
  };

  return (
    <DbContext.Provider value={valorContexto}>
      {children}
    </DbContext.Provider>
  );
};

// Hook personalizado para usar el contexto
export const useDb = (): DbContextType => {
  const context = useContext(DbContext);
  if (context === undefined) {
    throw new Error('useDb debe usarse dentro de un DbProvider');
  }
  return context;
};

export default DbContext;
