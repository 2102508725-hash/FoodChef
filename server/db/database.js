import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, "schema.sql");

let dbInstance = null;

/**
 * Opens or returns the singleton SQLite database connection.
 * @param {string} [customPath] Optional database path (e.g., ':memory:' for tests)
 * @returns {DatabaseSync}
 */
export function getDb(customPath) {
  if (dbInstance && !customPath) {
    return dbInstance;
  }

  const dbPath = customPath || process.env.DB_PATH || path.join(__dirname, "../data/foodchef.db");
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  if (dbPath !== ":memory:") {
    db.exec("PRAGMA journal_mode = WAL;");
  }
  db.exec("PRAGMA foreign_keys = ON;");

  const schemaSql = fs.readFileSync(schemaPath, "utf-8");
  db.exec(schemaSql);

  dbInstance = db;
  return db;
}

/**
 * Closes the active database connection (used in tests and graceful shutdown).
 */
export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
