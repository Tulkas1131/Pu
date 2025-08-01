import { RepositorioBase } from '../db-utils';

type LoteProduccion = {
  id: string;
  numero_lote: string;
  variedad_cerveza_id: string;
  volumen_producido: number;
  fecha_elaboracion: string;
  estado: 'Planificación' | 'Cocción' | 'Fermentación' | 'Maduración' | 'Envasado' | 'Finalizado' | 'Cancelado';
  notas?: string;
  fecha_creacion: string;
};

class RepositorioLotes extends RepositorioBase<LoteProduccion> {
  constructor() {
    super('lotes_produccion');
  }

  // Obtener lotes por estado
  obtenerPorEstado(estado: string): LoteProduccion[] {
    return this.obtenerTodos([{ campo: 'estado', operador: '=', valor: estado }]);
  }

  // Obtener lotes por rango de fechas
  obtenerPorRangoFechas(desde: string, hasta: string): LoteProduccion[] {
    return this.ejecutarConsulta<LoteProduccion>(
      'SELECT * FROM lotes_produccion WHERE fecha_elaboracion BETWEEN ? AND ?',
      [desde, hasta]
    );
  }

  // Actualizar el estado de un lote
  actualizarEstado(id: string, nuevoEstado: string, notas?: string): LoteProduccion | undefined {
    const datos: any = { estado: nuevoEstado };
    if (notas !== undefined) {
      datos.notas = notas;
    }
    return this.actualizar(id, datos);
  }

  // Obtener el volumen total envasado para un lote
  obtenerVolumenEnvasado(loteId: string): number {
    const resultado = db
      .prepare(
        `SELECT IFNULL(SUM(d.cantidad * f.volumen), 0) as volumen_total
         FROM detalles_envase d
         JOIN formatos_envase f ON d.formato_id = f.id
         WHERE d.lote_id = ?`
      )
      .get(loteId) as { volumen_total: number };

    return resultado.volumen_total || 0;
  }

  // Verificar si un lote puede ser movido a un estado específico
  validarCambioEstado(id: string, nuevoEstado: string): { valido: boolean; mensaje?: string } {
    const lote = this.obtenerPorId(id);
    if (!lote) {
      return { valido: false, mensaje: 'Lote no encontrado' };
    }

    // Validar transiciones de estado
    const estadoActual = lote.estado;
    const estadosValidos: Record<string, string[]> = {
      'Planificación': ['Cocción', 'Cancelado'],
      'Cocción': ['Fermentación', 'Cancelado'],
      'Fermentación': ['Maduración', 'Cancelado'],
      'Maduración': ['Envasado', 'Cancelado'],
      'Envasado': ['Finalizado', 'Cancelado'],
      'Finalizado': [],
      'Cancelado': []
    };

    if (!estadosValidos[estadoActual]?.includes(nuevoEstado)) {
      return { 
        valido: false, 
        mensaje: `No se puede cambiar el estado de '${estadoActual}' a '${nuevoEstado}'` 
      };
    }

    // Validaciones adicionales para estados específicos
    if (nuevoEstado === 'Envasado') {
      const volumenEnvasado = this.obtenerVolumenEnvasado(id);
      if (volumenEnvasado >= lote.volumen_producido) {
        return { 
          valido: false, 
          mensaje: 'El volumen ya ha sido completamente envasado' 
        };
      }
    }

    return { valido: true };
  }
}

export const lotesRepositorio = new RepositorioLotes();
export type { LoteProduccion };
