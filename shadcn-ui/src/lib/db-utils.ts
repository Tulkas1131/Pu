import db from './db';

// Tipos de datos
type WhereClause = {
  campo: string;
  operador: '=' | '!=' | '>' | '>=' | '<' | '<=' | 'LIKE' | 'IN';
  valor: any;
};

type OrderByClause = {
  campo: string;
  direccion: 'ASC' | 'DESC';
};

// Clase base para operaciones CRUD
class RepositorioBase<T> {
  constructor(private nombreTabla: string) {}

  // Obtener todos los registros
  obtenerTodos(filtros: WhereClause[] = [], ordenarPor: OrderByClause[] = []): T[] {
    let query = `SELECT * FROM ${this.nombreTabla}`;
    const params: any[] = [];

    // Aplicar filtros
    if (filtros.length > 0) {
      const condiciones = filtros.map((filtro, index) => {
        params.push(filtro.valor);
        return `${filtro.campo} ${filtro.operador} ?`;
      });
      query += ` WHERE ${condiciones.join(' AND ')}`;
    }

    // Aplicar ordenamiento
    if (ordenarPor.length > 0) {
      const orden = ordenarPor.map(o => `${o.campo} ${o.direccion}`).join(', ');
      query += ` ORDER BY ${orden}`;
    }

    const stmt = db.prepare(query);
    return stmt.all(...params) as T[];
  }

  // Obtener por ID
  obtenerPorId(id: string): T | undefined {
    const stmt = db.prepare(`SELECT * FROM ${this.nombreTabla} WHERE id = ?`);
    return stmt.get(id) as T | undefined;
  }

  // Crear registro
  crear(datos: Omit<T, 'id' | 'fecha_creacion'>): T {
    const campos = Object.keys(datos).join(', ');
    const placeholders = Object.keys(datos).map(() => '?').join(', ');
    const valores = Object.values(datos);
    
    const stmt = db.prepare(
      `INSERT INTO ${this.nombreTabla} (${campos}, fecha_creacion) VALUES (${placeholders}, CURRENT_TIMESTAMP) RETURNING *`
    );
    
    return stmt.get(...valores) as T;
  }

  // Actualizar registro
  actualizar(id: string, datos: Partial<Omit<T, 'id' | 'fecha_creacion'>>): T | undefined {
    const campos = Object.keys(datos).map(campo => `${campo} = ?`).join(', ');
    const valores = Object.values(datos);
    
    const stmt = db.prepare(
      `UPDATE ${this.nombreTabla} SET ${campos} WHERE id = ? RETURNING *`
    );
    
    return stmt.get(...valores, id) as T | undefined;
  }

  // Eliminar registro
  eliminar(id: string): boolean {
    const stmt = db.prepare(`DELETE FROM ${this.nombreTabla} WHERE id = ?`);
    const result = stmt.run(id);
    return result.changes > 0;
  }

  // Ejecutar consulta personalizada
  ejecutarConsulta<T = any>(consulta: string, parametros: any[] = []): T[] {
    const stmt = db.prepare(consulta);
    return stmt.all(...parametros) as T[];
  }
}

// Exportar la clase base y tipos
export { RepositorioBase, WhereClause, OrderByClause };

// Inicializar la base de datos si no existe
import './db';
