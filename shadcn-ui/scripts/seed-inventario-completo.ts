import { v4 as uuidv4 } from 'uuid';
import db from '../src/lib/db';

// Datos de ejemplo para el inventario
const insumos = [
  // Granos
  {
    id: uuidv4(),
    nombre: 'Malta Pilsen',
    categoria: 'Granos',
    unidad: 'kg',
    cantidad_en_stock: 500,
    nivel_minimo_stock: 100,
    proveedor: 'Maltería Argentina',
  },
  {
    id: uuidv4(),
    nombre: 'Malta Caramelo 60L',
    categoria: 'Granos',
    unidad: 'kg',
    cantidad_en_stock: 200,
    nivel_minimo_stock: 50,
    proveedor: 'Maltear',
  },
  {
    id: uuidv4(),
    nombre: 'Malta Chocolate',
    categoria: 'Granos',
    unidad: 'kg',
    cantidad_en_stock: 100,
    nivel_minimo_stock: 30,
    proveedor: 'Maltería Argentina',
  },
  {
    id: uuidv4(),
    nombre: 'Avena',
    categoria: 'Granos',
    unidad: 'kg',
    cantidad_en_stock: 150,
    nivel_minimo_stock: 40,
    proveedor: 'Alimentos S.A.',
  },

  // Lúpulos
  {
    id: uuidv4(),
    nombre: 'Cascade',
    categoria: 'Lúpulos',
    unidad: 'g',
    cantidad_en_stock: 5000,
    nivel_minimo_stock: 1000,
    proveedor: 'Hops Argentina',
  },
  {
    id: uuidv4(),
    nombre: 'Amarillo',
    categoria: 'Lúpulos',
    unidad: 'g',
    cantidad_en_stock: 3000,
    nivel_minimo_stock: 800,
    proveedor: 'Hops Argentina',
  },
  {
    id: uuidv4(),
    nombre: 'Mosaic',
    categoria: 'Lúpulos',
    unidad: 'g',
    cantidad_en_stock: 4000,
    nivel_minimo_stock: 1000,
    proveedor: 'Hops Argentina',
  },

  // Levaduras
  {
    id: uuidv4(),
    nombre: 'US-05 American Ale',
    categoria: 'Levaduras',
    unidad: 'unidad',
    cantidad_en_stock: 20,
    nivel_minimo_stock: 5,
    proveedor: 'Fermentis',
  },
  {
    id: uuidv4(),
    nombre: 'WB-06 Wheat Beer',
    categoria: 'Levaduras',
    unidad: 'unidad',
    cantidad_en_stock: 15,
    nivel_minimo_stock: 3,
    proveedor: 'Fermentis',
  },
  {
    id: uuidv4(),
    nombre: 'S-04 English Ale',
    categoria: 'Levaduras',
    unidad: 'unidad',
    cantidad_en_stock: 18,
    nivel_minimo_stock: 5,
    proveedor: 'Fermentis',
  },

  // Aditivos
  {
    id: uuidv4(),
    nombre: 'Clarificante Irish Moss',
    categoria: 'Aditivos',
    unidad: 'g',
    cantidad_en_stock: 500,
    nivel_minimo_stock: 100,
    proveedor: 'Brewferm',
  },
  {
    id: uuidv4(),
    nombre: 'Goma de Algarrobo',
    categoria: 'Aditivos',
    unidad: 'g',
    cantidad_en_stock: 300,
    nivel_minimo_stock: 50,
    proveedor: 'Brewferm',
  },
  {
    id: uuidv4(),
    nombre: 'Ácido Cítrico',
    categoria: 'Aditivos',
    unidad: 'g',
    cantidad_en_stock: 200,
    nivel_minimo_stock: 30,
    proveedor: 'Química Industrial',
  },

  // Envases
  {
    id: uuidv4(),
    nombre: 'Lata 473ml',
    categoria: 'Envases',
    unidad: 'unidad',
    cantidad_en_stock: 2000,
    nivel_minimo_stock: 500,
    proveedor: 'Envases del Sur',
  },
  {
    id: uuidv4(),
    nombre: 'Botella 500ml',
    categoria: 'Envases',
    unidad: 'unidad',
    cantidad_en_stock: 1500,
    nivel_minimo_stock: 400,
    proveedor: 'Vidriería Argentina',
  },
  {
    id: uuidv4(),
    nombre: 'Barril 30L',
    categoria: 'Envases',
    unidad: 'unidad',
    cantidad_en_stock: 15,
    nivel_minimo_stock: 5,
    proveedor: 'Envases Especiales',
  },
  {
    id: uuidv4(),
    nombre: 'Chapita Estándar',
    categoria: 'Envases',
    unidad: 'unidad',
    cantidad_en_stock: 5000,
    nivel_minimo_stock: 1000,
    proveedor: 'Envases del Sur',
  },

  // Otros
  {
    id: uuidv4(),
    nombre: 'Solución Sanitizante',
    categoria: 'Otros',
    unidad: 'L',
    cantidad_en_stock: 50,
    nivel_minimo_stock: 10,
    proveedor: 'Química Industrial',
  },
  {
    id: uuidv4(),
    nombre: 'Guantes de Nitrilo',
    categoria: 'Otros',
    unidad: 'par',
    cantidad_en_stock: 20,
    nivel_minimo_stock: 5,
    proveedor: 'Seguridad Industrial',
  },
  {
    id: uuidv4(),
    nombre: 'Toallas Descartables',
    categoria: 'Otros',
    unidad: 'paquete',
    cantidad_en_stock: 10,
    nivel_minimo_stock: 3,
    proveedor: 'Limpieza Total',
  },
];

// Función para insertar datos
async function seedInventario() {
  try {
    console.log('🔵 Iniciando inserción de datos de inventario...');
    
    // Iniciar transacción
    db.exec('BEGIN TRANSACTION');

    // Verificar si la tabla existe, si no, crearla
    db.exec(`
      CREATE TABLE IF NOT EXISTS articulos_inventario (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        categoria TEXT CHECK(categoria IN ('Granos', 'Lúpulos', 'Levaduras', 'Aditivos', 'Envases', 'Otros')),
        unidad TEXT NOT NULL,
        cantidad_en_stock REAL NOT NULL DEFAULT 0,
        nivel_minimo_stock REAL DEFAULT 0,
        proveedor TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Limpiar tabla existente (opcional, comenta si no deseas borrar datos existentes)
    db.exec('DELETE FROM articulos_inventario');

    // Preparar consulta de inserción
    const stmt = db.prepare(`
      INSERT INTO articulos_inventario 
      (id, nombre, categoria, unidad, cantidad_en_stock, nivel_minimo_stock, proveedor)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    // Insertar cada artículo
    insumos.forEach(insumo => {
      stmt.run(
        insumo.id,
        insumo.nombre,
        insumo.categoria,
        insumo.unidad,
        insumo.cantidad_en_stock,
        insumo.nivel_minimo_stock,
        insumo.proveedor
      );
      console.log(`✅ Añadido: ${insumo.nombre} (${insumo.categoria})`);
    });

    // Confirmar transacción
    db.exec('COMMIT');
    console.log('✅ ¡Todos los artículos de inventario han sido insertados correctamente!');
  } catch (error) {
    // Revertir en caso de error
    db.exec('ROLLBACK');
    console.error('❌ Error al insertar datos:', error);
  } finally {
    // No cerrar la conexión para permitir que el proceso termine correctamente
    console.log('✅ Proceso de inserción finalizado');
  }
}

// Ejecutar la función
seedInventario();
