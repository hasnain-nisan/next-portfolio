import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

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

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "user" (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      emailVerified INTEGER NOT NULL DEFAULT 0,
      image TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "session" (
      id TEXT PRIMARY KEY,
      expiresAt TEXT NOT NULL,
      token TEXT NOT NULL UNIQUE,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      ipAddress TEXT,
      userAgent TEXT,
      userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS session_userId_idx ON "session"(userId);
    CREATE TABLE IF NOT EXISTS "account" (
      id TEXT PRIMARY KEY,
      accountId TEXT NOT NULL,
      providerId TEXT NOT NULL,
      userId TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
      accessToken TEXT,
      refreshToken TEXT,
      idToken TEXT,
      accessTokenExpiresAt TEXT,
      refreshTokenExpiresAt TEXT,
      scope TEXT,
      password TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS account_userId_idx ON "account"(userId);
    CREATE TABLE IF NOT EXISTS "verification" (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      value TEXT NOT NULL,
      expiresAt TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS verification_identifier_idx ON "verification"(identifier);
    CREATE TABLE IF NOT EXISTS "rateLimit" (
      id TEXT PRIMARY KEY,
      key TEXT NOT NULL UNIQUE,
      count INTEGER NOT NULL,
      lastRequest INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS portfolio (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      revision INTEGER NOT NULL,
      updatedAt TEXT NOT NULL,
      updatedBy TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      expiresAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS messages_expiresAt_idx ON messages(expiresAt);
    CREATE TABLE IF NOT EXISTS limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      expiresAt INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS limits_expiresAt_idx ON limits(expiresAt);
  `);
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
