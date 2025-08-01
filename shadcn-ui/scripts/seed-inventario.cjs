// @ts-check
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const Database = require('better-sqlite3');
const readline = require('readline');

// Configuración de la base de datos
const rutaDB = path.join(process.cwd(), 'pukalan.db');
const db = new Database(rutaDB, { verbose: console.log });

// Habilitar claves foráneas
db.pragma('foreign_keys = ON');

// Inicializar la base de datos
function inicializarBD() {
  try {
    // Tabla de artículos de inventario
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
    
    console.log('✅ Base de datos inicializada correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error al inicializar la base de datos:', error);
    return false;
  }
}

// Datos de ejemplo para el inventario
const articulosEjemplo = [
  // Granos
  { nombre: 'Malta Pale Ale', categoria: 'Granos', unidad: 'kg', cantidad_en_stock: 100, nivel_minimo_stock: 20, proveedor: 'Maltería Argentina' },
  { nombre: 'Malta Caramelo', categoria: 'Granos', unidad: 'kg', cantidad_en_stock: 50, nivel_minimo_stock: 10, proveedor: 'Maltería Argentina' },
  { nombre: 'Malta Chocolate', categoria: 'Granos', unidad: 'kg', cantidad_en_stock: 30, nivel_minimo_stock: 5, proveedor: 'Maltería Argentina' },
  { nombre: 'Avena', categoria: 'Granos', unidad: 'kg', cantidad_en_stock: 40, nivel_minimo_stock: 10, proveedor: 'Distribuidora Granix' },
  
  // Lúpulos
  { nombre: 'Cascade', categoria: 'Lúpulos', unidad: 'g', cantidad_en_stock: 2000, nivel_minimo_stock: 500, proveedor: 'Hops Direct' },
  { nombre: 'Amarillo', categoria: 'Lúpulos', unidad: 'g', cantidad_en_stock: 1500, nivel_minimo_stock: 300, proveedor: 'Hops Direct' },
  { nombre: 'Mosaic', categoria: 'Lúpulos', unidad: 'g', cantidad_en_stock: 1000, nivel_minimo_stock: 200, proveedor: 'Hops Direct' },
  
  // Levaduras
  { nombre: 'US-05', categoria: 'Levaduras', unidad: 'unidad', cantidad_en_stock: 20, nivel_minimo_stock: 5, proveedor: 'Fermentis' },
  { nombre: 'W-34/70', categoria: 'Levaduras', unidad: 'unidad', cantidad_en_stock: 15, nivel_minimo_stock: 3, proveedor: 'Fermentis' },
  { nombre: 'Belgian Ale', categoria: 'Levaduras', unidad: 'unidad', cantidad_en_stock: 10, nivel_minimo_stock: 2, proveedor: 'Wyeast' },
  
  // Aditivos
  { nombre: 'Cloruro de Calcio', categoria: 'Aditivos', unidad: 'g', cantidad_en_stock: 5000, nivel_minimo_stock: 1000, proveedor: 'Química Argentina' },
  { nombre: 'Gypsum', categoria: 'Aditivos', unidad: 'g', cantidad_en_stock: 3000, nivel_minimo_stock: 500, proveedor: 'Química Argentina' },
  { nombre: 'Irish Moss', categoria: 'Aditivos', unidad: 'g', cantidad_en_stock: 1000, nivel_minimo_stock: 200, proveedor: 'Brewferm' },
  
  // Envases
  { nombre: 'Botella 500ml Ámbar', categoria: 'Envases', unidad: 'unidad', cantidad_en_stock: 500, nivel_minimo_stock: 100, proveedor: 'Envases del Plata' },
  { nombre: 'Tapa Corona', categoria: 'Envases', unidad: 'unidad', cantidad_en_stock: 600, nivel_minimo_stock: 150, proveedor: 'Envases del Plata' },
  { nombre: 'Keg 20L', categoria: 'Envases', unidad: 'unidad', cantidad_en_stock: 10, nivel_minimo_stock: 2, proveedor: 'Keg Solutions' },
  
  // Otros
  { nombre: 'Sanitizador Star San', categoria: 'Otros', unidad: 'ml', cantidad_en_stock: 5000, nivel_minimo_stock: 1000, proveedor: 'Brewferm' },
  { nombre: 'Limpiador PBW', categoria: 'Otros', unidad: 'g', cantidad_en_stock: 2000, nivel_minimo_stock: 500, proveedor: 'Brewferm' },
];

// Función para insertar datos
function insertarDatos() {
  try {
    console.log('Insertando datos de ejemplo...');
    
    // Iniciar transacción
    db.exec('BEGIN TRANSACTION');
    
    // Insertar cada artículo
    const stmt = db.prepare(
      'INSERT INTO articulos_inventario (id, nombre, categoria, unidad, cantidad_en_stock, nivel_minimo_stock, proveedor, fecha_creacion) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    
    for (const articulo of articulosEjemplo) {
      const id = uuidv4();
      const fechaCreacion = new Date().toISOString();
      
      stmt.run(
        id,
        articulo.nombre,
        articulo.categoria,
        articulo.unidad,
        articulo.cantidad_en_stock,
        articulo.nivel_minimo_stock,
        articulo.proveedor || null,
        fechaCreacion
      );
      
      console.log(`✅ Artículo agregado: ${articulo.nombre}`);
    }
    
    // Confirmar transacción
    db.exec('COMMIT');
    
    console.log('\n¡Datos de ejemplo insertados correctamente! 🎉');
    console.log(`Se han agregado ${articulosEjemplo.length} artículos al inventario.`);
    
    return true;
  } catch (error) {
    // Revertir en caso de error
    db.exec('ROLLBACK');
    console.error('❌ Error al insertar datos de ejemplo:', error);
    return false;
  }
}

// Función principal
function main() {
  console.log('Iniciando población de datos de ejemplo...');
  
  try {
    // Inicializar la base de datos
    if (!inicializarBD()) {
      console.error('No se pudo inicializar la base de datos. Abortando...');
      return;
    }
    
    // Verificar si ya hay datos
    const count = db.prepare('SELECT COUNT(*) as count FROM articulos_inventario').get().count;
    
    if (count > 0) {
      console.log(`La tabla ya tiene ${count} artículos. ¿Deseas continuar y agregar los datos de ejemplo? (s/n)`);
      
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      rl.question('', (respuesta) => {
        rl.close();
        
        if (respuesta.toLowerCase() === 's') {
          insertarDatos();
        } else {
          console.log('Operación cancelada.');
        }
        db.close();
      });
    } else {
      insertarDatos();
      db.close();
    }
  } catch (error) {
    console.error('❌ Error en la ejecución del script:', error);
    db.close();
  }
}

// Ejecutar la función principal
if (require.main === module) {
  main();
}
