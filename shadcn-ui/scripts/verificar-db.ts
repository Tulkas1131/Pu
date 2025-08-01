import Database from 'better-sqlite3';
import path from 'path';

// Ruta a la base de datos
const rutaDB = path.join(process.cwd(), 'pukalan.db');
console.log(`🔍 Verificando base de datos en: ${rutaDB}`);

// Conectar a la base de datos
const db = new Database(rutaDB, { verbose: console.log });

try {
  // Verificar si la tabla de artículos existe
  const tableExists = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='articulos_inventario'"
  ).get();

  if (!tableExists) {
    console.log('❌ La tabla "articulos_inventario" no existe en la base de datos');
    process.exit(1);
  }

  console.log('✅ Tabla "articulos_inventario" encontrada');

  // Contar artículos
  const count = db.prepare('SELECT COUNT(*) as count FROM articulos_inventario').get();
  console.log(`📊 Total de artículos en inventario: ${count.count}`);

  // Mostrar algunos artículos
  const items = db.prepare('SELECT nombre, categoria, cantidad_en_stock, unidad FROM articulos_inventario LIMIT 5').all();
  console.log('\n📝 Algunos artículos de ejemplo:');
  console.table(items);

  // Mostrar recuento por categoría
  const byCategory = db.prepare(
    'SELECT categoria, COUNT(*) as cantidad FROM articulos_inventario GROUP BY categoria'
  ).all();
  console.log('\n🗂️ Artículos por categoría:');
  console.table(byCategory);

} catch (error) {
  console.error('❌ Error al verificar la base de datos:', error);
} finally {
  // Cerrar la conexión
  db.close();
}
