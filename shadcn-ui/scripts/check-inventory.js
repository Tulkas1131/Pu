const db = require('../src/lib/db');

// Verificar artículos en el inventario
function checkInventory() {
  try {
    // Verificar si la tabla existe
    const tableExists = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='articulos_inventario'"
    ).get();

    if (!tableExists) {
      console.log("❌ La tabla 'articulos_inventario' no existe");
      return;
    }

    // Contar artículos
    const count = db.prepare("SELECT COUNT(*) as count FROM articulos_inventario").get();
    console.log(`\n📊 Total de artículos en inventario: ${count.count}`);

    // Mostrar algunos artículos de ejemplo
    const items = db.prepare("SELECT nombre, categoria, cantidad_en_stock, unidad FROM articulos_inventario LIMIT 5").all();
    console.log("\n📝 Algunos artículos de ejemplo:");
    console.table(items);

    // Mostrar recuento por categoría
    const byCategory = db.prepare(
      "SELECT categoria, COUNT(*) as cantidad FROM articulos_inventario GROUP BY categoria"
    ).all();
    console.log("\n🗂️ Artículos por categoría:");
    console.table(byCategory);

  } catch (error) {
    console.error("❌ Error al verificar el inventario:", error);
  } finally {
    // No cerrar la conexión para permitir que el proceso termine correctamente
  }
}

checkInventory();
