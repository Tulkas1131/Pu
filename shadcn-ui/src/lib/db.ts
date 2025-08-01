// Usamos una implementación en memoria para el navegador
let db: any = {
  prepare: () => ({
    all: () => [],
    run: () => ({}),
    get: () => ({}),
  }),
  exec: () => {},
  pragma: () => {},
};

// Solo importar better-sqlite3 en el servidor (Node.js)
if (typeof window === 'undefined') {
  const Database = require('better-sqlite3');
  const path = require('path');
  const rutaDB = path.join(process.cwd(), 'pukalan.db');
  db = new Database(rutaDB, { verbose: console.log });
}

// Habilitar claves foráneas
db.pragma('claves_foraneas = ON');

// Función para inicializar la base de datos
const inicializarBD = () => {
  try {
    // Tabla de variedades de cerveza
    db.exec(`
      CREATE TABLE IF NOT EXISTS variedades_cerveza (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        descripcion TEXT,
        estilo TEXT,
        alcohol REAL,
        ibu INTEGER,
        color TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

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
      );
    `);

    // Tabla de formatos de envasado
    db.exec(`
      CREATE TABLE IF NOT EXISTS formatos_envase (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        tipo TEXT CHECK(tipo IN ('Lata', 'Barril', 'Botella', 'Otro')) NOT NULL,
        volumen REAL NOT NULL,
        es_retornable BOOLEAN NOT NULL DEFAULT 0,
        cantidad_en_stock INTEGER DEFAULT 0,
        cantidad_vacia INTEGER DEFAULT 0,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tabla de lotes de producción
    db.exec(`
      CREATE TABLE IF NOT EXISTS lotes_produccion (
        id TEXT PRIMARY KEY,
        numero_lote TEXT NOT NULL,
        variedad_cerveza_id TEXT NOT NULL,
        volumen_producido REAL NOT NULL,
        fecha_elaboracion DATETIME NOT NULL,
        estado TEXT NOT NULL,
        notas TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (variedad_cerveza_id) REFERENCES variedades_cerveza(id)
      );
    `);

    // Tabla de detalles de envasado
    db.exec(`
      CREATE TABLE IF NOT EXISTS detalles_envase (
        id TEXT PRIMARY KEY,
        lote_id TEXT NOT NULL,
        formato_id TEXT NOT NULL,
        cantidad INTEGER NOT NULL,
        fecha_envase DATETIME NOT NULL,
        fecha_caducidad DATETIME,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (lote_id) REFERENCES lotes_produccion(id),
        FOREIGN KEY (formato_id) REFERENCES formatos_envase(id)
      );
    `);

    // Tabla de clientes
    db.exec(`
      CREATE TABLE IF NOT EXISTS clientes (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        correo TEXT,
        telefono TEXT,
        direccion TEXT,
        tipo TEXT CHECK(tipo IN ('Bar', 'Restaurante', 'Tienda', 'Particular', 'Distribuidor', 'Otro')),
        notas TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tabla de ventas
    db.exec(`
      CREATE TABLE IF NOT EXISTS ventas (
        id TEXT PRIMARY KEY,
        numero_venta TEXT NOT NULL,
        cliente_id TEXT,
        fecha_venta DATETIME NOT NULL,
        estado TEXT NOT NULL,
        monto_total REAL NOT NULL,
        notas TEXT,
        fecha_pago DATETIME,
        fecha_entrega DATETIME,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cliente_id) REFERENCES clientes(id)
      );
    `);

    // Tabla de artículos de venta
    db.exec(`
      CREATE TABLE IF NOT EXISTS articulos_venta (
        id TEXT PRIMARY KEY,
        venta_id TEXT NOT NULL,
        producto_id TEXT,
        producto_tipo TEXT NOT NULL,
        descripcion TEXT NOT NULL,
        cantidad INTEGER NOT NULL,
        precio_unitario REAL NOT NULL,
        descuento REAL DEFAULT 0,
        impuestos REAL DEFAULT 0,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (venta_id) REFERENCES ventas(id)
      );
    `);

    console.log('Base de datos inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
  }
};

// Inicializar la base de datos al cargar el módulo
inicializarBD();

export default db;
