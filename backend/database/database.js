const Database = require("better-sqlite3");
const path = require("path");

const databasePath = path.join(
  __dirname,
  "aeromind.db"
);

const db = new Database(databasePath);

db.pragma("journal_mode = WAL");


// =====================================================
// USERS TABLE
// =====================================================

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    name TEXT NOT NULL,

    email TEXT NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    created_at TEXT NOT NULL
  );
`);


// =====================================================
// BRIEFINGS TABLE
// =====================================================

db.exec(`
  CREATE TABLE IF NOT EXISTS briefings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    departure TEXT NOT NULL,

    destination TEXT NOT NULL,

    risk_score INTEGER,

    risk_level TEXT,

    recommended_action TEXT,

    situation TEXT,

    primary_concerns TEXT,

    forecast_concerns TEXT,

    operational_impact TEXT,

    alternate_airport TEXT,

    alternate_reason TEXT,

    data_confidence TEXT,

    ai_model TEXT,

    ai_analysis TEXT,

    created_at TEXT NOT NULL
  );
`);


// =====================================================
// DATABASE MIGRATION
// Add user_id to existing briefings table
// =====================================================

const briefingColumns =
  db.prepare(
    "PRAGMA table_info(briefings)"
  ).all();

const hasUserId =
  briefingColumns.some(
    (column) =>
      column.name === "user_id"
  );

if (!hasUserId) {
  db.exec(`
    ALTER TABLE briefings
    ADD COLUMN user_id INTEGER
    REFERENCES users(id);
  `);
}


module.exports = db;