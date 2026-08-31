const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'salon_platform.sqlite');

let sqlDb;

// Initialize Database Synchronously
function getDatabase() {
  if (sqlDb) return sqlDb;

  // We need to load sql.js WASM
  const SQL = require('sql.js/dist/sql-wasm.js');
  const wasmBinary = fs.readFileSync(path.join(__dirname, '../../node_modules/sql.js/dist/sql-wasm.wasm'));

  let rawDb;
  const wasmReady = initSqlJs({ wasmBinary });
  // Since initSqlJs returns a Promise in node, let's instantiate properly
  // Or we can use synchronous buffer reading if pre-compiled
  return wasmReady.then(SQLModule => {
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      rawDb = new SQLModule.Database(fileBuffer);
    } else {
      rawDb = new SQLModule.Database();
    }
    return wrapDatabase(rawDb);
  });
}

function saveDbToDisk(rawDb) {
  try {
    const data = rawDb.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    console.error('Error saving SQLite DB to disk:', err);
  }
}

function wrapDatabase(rawDb) {
  let inTx = false;

  const wrapper = {
    raw: rawDb,
    exec(sql) {
      rawDb.exec(sql);
      if (!inTx) {
        saveDbToDisk(rawDb);
      }
    },
    prepare(sql) {
      return {
        get(...params) {
          const stmt = rawDb.prepare(sql);
          stmt.bind(params);
          let result = null;
          if (stmt.step()) {
            result = stmt.getAsObject();
          }
          stmt.free();
          return result;
        },
        all(...params) {
          const stmt = rawDb.prepare(sql);
          stmt.bind(params);
          const results = [];
          while (stmt.step()) {
            results.push(stmt.getAsObject());
          }
          stmt.free();
          return results;
        },
        run(...params) {
          rawDb.run(sql, params);
          
          // Get last insert rowid and changes
          const lastIdRes = rawDb.exec('SELECT last_insert_rowid() as id');
          const lastInsertRowid = lastIdRes.length && lastIdRes[0].values.length ? lastIdRes[0].values[0][0] : 0;
          const changesRes = rawDb.exec('SELECT changes() as count');
          const changes = changesRes.length && changesRes[0].values.length ? changesRes[0].values[0][0] : 0;

          if (!inTx) {
            saveDbToDisk(rawDb);
          }
          
          return { lastInsertRowid, changes };
        }
      };
    },
    transaction(fn) {
      return (...args) => {
        inTx = true;
        rawDb.exec('BEGIN TRANSACTION;');
        try {
          const res = fn(...args);
          rawDb.exec('COMMIT;');
          inTx = false;
          saveDbToDisk(rawDb);
          return res;
        } catch (err) {
          try {
            rawDb.exec('ROLLBACK;');
          } catch (e) {
            // Ignore rollback if already rolled back
          }
          inTx = false;
          throw err;
        }
      };
    }
  };

  // Initialize schema
  initializeSchema(wrapper);
  return wrapper;
}

function initializeSchema(db) {
  const schemaSql = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('CUSTOMER', 'SALON_OWNER', 'ADMIN')),
      phone TEXT,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS salons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      slug TEXT UNIQUE,
      tagline TEXT,
      description TEXT,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'Tamil Nadu',
      zip_code TEXT,
      phone TEXT,
      email TEXT,
      banner_image TEXT,
      logo_image TEXT,
      rating REAL DEFAULT 4.8,
      review_count INTEGER DEFAULT 0,
      open_time TEXT DEFAULT '09:00',
      close_time TEXT DEFAULT '21:00',
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'PENDING_APPROVAL', 'SUSPENDED')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      salon_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      duration_mins INTEGER NOT NULL DEFAULT 30,
      is_active INTEGER DEFAULT 1,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (salon_id) REFERENCES salons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS stylists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      salon_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      bio TEXT,
      photo_url TEXT,
      experience_years INTEGER DEFAULT 3,
      rating REAL DEFAULT 4.9,
      is_active INTEGER DEFAULT 1,
      start_time TEXT DEFAULT '09:00',
      end_time TEXT DEFAULT '20:00',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (salon_id) REFERENCES salons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS stylist_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stylist_id INTEGER NOT NULL,
      service_id INTEGER NOT NULL,
      FOREIGN KEY (stylist_id) REFERENCES stylists(id) ON DELETE CASCADE,
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
      UNIQUE(stylist_id, service_id)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_number TEXT UNIQUE NOT NULL,
      customer_id INTEGER NOT NULL,
      salon_id INTEGER NOT NULL,
      stylist_id INTEGER NOT NULL,
      service_id INTEGER NOT NULL,
      booking_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'CONFIRMED' CHECK(status IN ('CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
      payment_status TEXT NOT NULL DEFAULT 'PAID_AT_SALON' CHECK(payment_status IN ('PAID_AT_SALON', 'PAID_ONLINE')),
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (salon_id) REFERENCES salons(id) ON DELETE CASCADE,
      FOREIGN KEY (stylist_id) REFERENCES stylists(id) ON DELETE CASCADE,
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_stylist_date ON bookings(stylist_id, booking_date, status);
    CREATE INDEX IF NOT EXISTS idx_salons_city ON salons(city, status);
  `;

  db.exec(schemaSql);
}

// Module export synchronous singleton helper
let dbInstance = null;

async function initDB() {
  if (!dbInstance) {
    dbInstance = await getDatabase();
  }
  return dbInstance;
}

function getDB() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call await initDB() first.');
  }
  return dbInstance;
}

module.exports = {
  initDB,
  getDB
};
