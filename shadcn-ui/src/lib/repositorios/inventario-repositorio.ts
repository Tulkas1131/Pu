import { RepositorioBase } from '../db-utils';

type ArticuloInventario = {
  id: string;
  nombre: string;
  categoria: 'Granos' | 'Lúpulos' | 'Levaduras' | 'Aditivos' | 'Envases' | 'Otros';
  unidad: string;
  cantidad_en_stock: number;
  nivel_minimo_stock: number;
  proveedor?: string;
  fecha_creacion: string;
};

class RepositorioInventario extends RepositorioBase<ArticuloInventario> {
  constructor() {
    super('articulos_inventario');
  }

  // Métodos específicos para inventario
  
  obtenerPorCategoria(categoria: string): ArticuloInventario[] {
    return this.obtenerTodos([{ campo: 'categoria', operador: '=', valor: categoria }]);
  }

  obtenerBajoStock(): ArticuloInventario[] {
    return this.ejecutarConsulta<ArticuloInventario>(
      'SELECT * FROM articulos_inventario WHERE cantidad_en_stock <= nivel_minimo_stock'
    );
  }

  ajustarStock(id: string, cantidad: number): ArticuloInventario | undefined {
    // Usar una transacción para asegurar la integridad de los datos
    try {
      db.exec('BEGIN TRANSACTION');
      
      // Obtener el artículo actual
      const articulo = this.obtenerPorId(id);
      if (!articulo) throw new Error('Artículo no encontrado');
      
      // Calcular la nueva cantidad
      const nuevaCantidad = articulo.cantidad_en_stock + cantidad;
      if (nuevaCantidad < 0) {
        throw new Error('No hay suficiente stock disponible');
      }
      
      // Actualizar la cantidad
      const stmt = db.prepare(
        'UPDATE articulos_inventario SET cantidad_en_stock = ? WHERE id = ? RETURNING *'
      );
      
      const resultado = stmt.get(nuevaCantidad, id) as ArticuloInventario | undefined;
      
      // Confirmar la transacción
      db.exec('COMMIT');
      
      return resultado;
    } catch (error) {
      // Revertir la transacción en caso de error
      db.exec('ROLLBACK');
      console.error('Error al ajustar el stock:', error);
      throw error;
    }
  }
}

export const inventarioRepositorio = new RepositorioInventario();
export type { ArticuloInventario };
