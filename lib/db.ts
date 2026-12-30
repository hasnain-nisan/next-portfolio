import { randomUUID } from "node:crypto";
import { chmodSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createIndexSql, createSchemaSql, createTableSql, indexes, tables } from "./db-schema";

const globalDb = globalThis as unknown as {
  portfolioSqlite?: DatabaseSync;
  portfolioSqlitePath?: string;
};

function databasePath() {
  const configured = process.env.SQLITE_DB_PATH?.trim() || "data/portfolio.sqlite";
  return configured === ":memory:"
    ? configured
    : resolve(/* turbopackIgnore: true */ process.cwd(), configured);
}

function migrateMessagesToUuid(db: DatabaseSync) {
  const columns = db.prepare("PRAGMA table_info(messages)").all() as {
    name: string;
    type: string;
  }[];
  const id = columns.find((column) => column.name === "id");
  if (!id || id.type.toUpperCase() === "TEXT") return;
  const columnNames = tables.messages.columns.map((column) => column.name);
  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec(createTableSql("messages", "messages_uuid"));
    const rows = db
      .prepare(`SELECT ${columnNames.map((name) => `"${name}"`).join(", ")} FROM messages`)
      .all() as Record<string, string>[];
    const insert = db.prepare(
      `INSERT INTO messages_uuid (${columnNames.map((name) => `"${name}"`).join(", ")}) VALUES (${columnNames.map(() => "?").join(", ")})`,
    );
    for (const row of rows)
      insert.run(...columnNames.map((name) => (name === "id" ? randomUUID() : row[name])));
    db.exec("DROP TABLE messages");
    db.exec("ALTER TABLE messages_uuid RENAME TO messages");
    const index = indexes.find((item) => item.name === "messages_expiresAt_idx")!;
    db.exec(createIndexSql(index));
    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // The transaction may already be closed.
    }
    throw error;
  }
}

function migrate(db: DatabaseSync) {
  db.exec(createSchemaSql());
  migrateMessagesToUuid(db);
}

export function getDb() {
  const path = databasePath();
  if (globalDb.portfolioSqlite && globalDb.portfolioSqlitePath === path)
    return globalDb.portfolioSqlite;
  if (globalDb.portfolioSqlite) {
    try {
      globalDb.portfolioSqlite.close();
    } catch {
      // The previous handle may already be closed.
    }
  }
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  if (path !== ":memory:" && process.platform !== "win32") {
    try {
      chmodSync(path, 0o600);
    } catch {
      // Some filesystems do not support file modes.
    }
  }
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
  migrate(db);
  globalDb.portfolioSqlite = db;
  globalDb.portfolioSqlitePath = path;
  return db;
}

export function ensureSchema() {
  getDb();
}

export function closeDb() {
  if (!globalDb.portfolioSqlite) return;
  try {
    globalDb.portfolioSqlite.close();
  } finally {
    globalDb.portfolioSqlite = undefined;
    globalDb.portfolioSqlitePath = undefined;
  }
}
