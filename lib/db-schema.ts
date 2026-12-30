// Single source of truth for SQLite tables, columns, and indexes.
// Better Auth tables must match Better Auth's expected schema. Do not rename
// their tables or columns without updating the Better Auth configuration.

export type ColumnDefinition = {
  name: string;
  type: "TEXT" | "INTEGER";
  constraints?: string;
};
export type TableDefinition = { columns: ColumnDefinition[] };

export const tables = {
  // Better Auth manages these tables.
  user: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "name", type: "TEXT", constraints: "NOT NULL" },
      { name: "email", type: "TEXT", constraints: "NOT NULL UNIQUE" },
      { name: "emailVerified", type: "INTEGER", constraints: "NOT NULL DEFAULT 0" },
      { name: "image", type: "TEXT" },
      { name: "createdAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "updatedAt", type: "TEXT", constraints: "NOT NULL" },
    ],
  },
  session: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "expiresAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "token", type: "TEXT", constraints: "NOT NULL UNIQUE" },
      { name: "createdAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "updatedAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "ipAddress", type: "TEXT" },
      { name: "userAgent", type: "TEXT" },
      {
        name: "userId",
        type: "TEXT",
        constraints: 'NOT NULL REFERENCES "user"(id) ON DELETE CASCADE',
      },
    ],
  },
  account: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "accountId", type: "TEXT", constraints: "NOT NULL" },
      { name: "providerId", type: "TEXT", constraints: "NOT NULL" },
      {
        name: "userId",
        type: "TEXT",
        constraints: 'NOT NULL REFERENCES "user"(id) ON DELETE CASCADE',
      },
      { name: "accessToken", type: "TEXT" },
      { name: "refreshToken", type: "TEXT" },
      { name: "idToken", type: "TEXT" },
      { name: "accessTokenExpiresAt", type: "TEXT" },
      { name: "refreshTokenExpiresAt", type: "TEXT" },
      { name: "scope", type: "TEXT" },
      { name: "password", type: "TEXT" },
      { name: "createdAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "updatedAt", type: "TEXT", constraints: "NOT NULL" },
    ],
  },
  verification: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "identifier", type: "TEXT", constraints: "NOT NULL" },
      { name: "value", type: "TEXT", constraints: "NOT NULL" },
      { name: "expiresAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "createdAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "updatedAt", type: "TEXT", constraints: "NOT NULL" },
    ],
  },
  rateLimit: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "key", type: "TEXT", constraints: "NOT NULL UNIQUE" },
      { name: "count", type: "INTEGER", constraints: "NOT NULL" },
      { name: "lastRequest", type: "INTEGER", constraints: "NOT NULL" },
    ],
  },
  // Application tables.
  portfolio: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "content", type: "TEXT", constraints: "NOT NULL" },
      { name: "revision", type: "INTEGER", constraints: "NOT NULL" },
      { name: "updatedAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "updatedBy", type: "TEXT", constraints: "NOT NULL" },
    ],
  },
  messages: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "name", type: "TEXT", constraints: "NOT NULL" },
      { name: "email", type: "TEXT", constraints: "NOT NULL" },
      { name: "subject", type: "TEXT", constraints: "NOT NULL" },
      { name: "message", type: "TEXT", constraints: "NOT NULL" },
      { name: "createdAt", type: "TEXT", constraints: "NOT NULL" },
      { name: "expiresAt", type: "TEXT", constraints: "NOT NULL" },
    ],
  },
  limits: {
    columns: [
      { name: "key", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "count", type: "INTEGER", constraints: "NOT NULL" },
      { name: "expiresAt", type: "INTEGER", constraints: "NOT NULL" },
    ],
  },
  uploads: {
    columns: [
      { name: "id", type: "TEXT", constraints: "PRIMARY KEY" },
      { name: "fileName", type: "TEXT", constraints: "NOT NULL UNIQUE" },
      { name: "path", type: "TEXT", constraints: "NOT NULL UNIQUE" },
      { name: "mimeType", type: "TEXT", constraints: "NOT NULL" },
      { name: "size", type: "INTEGER", constraints: "NOT NULL" },
      { name: "uploadedBy", type: "TEXT", constraints: "NOT NULL" },
      { name: "createdAt", type: "TEXT", constraints: "NOT NULL" },
    ],
  },
} as const satisfies Record<string, TableDefinition>;

export type TableName = keyof typeof tables;

export const indexes = [
  { name: "session_userId_idx", table: "session", columns: ["userId"] },
  { name: "account_userId_idx", table: "account", columns: ["userId"] },
  { name: "verification_identifier_idx", table: "verification", columns: ["identifier"] },
  { name: "messages_expiresAt_idx", table: "messages", columns: ["expiresAt"] },
  { name: "limits_expiresAt_idx", table: "limits", columns: ["expiresAt"] },
  { name: "uploads_createdAt_idx", table: "uploads", columns: ["createdAt"] },
] as const satisfies readonly { name: string; table: TableName; columns: readonly string[] }[];

export function quoteIdentifier(name: string) {
  return `"${name.replaceAll('"', '""')}"`;
}

export function createTableSql(name: TableName, tableName: string = name) {
  const columns = (tables[name].columns as readonly ColumnDefinition[]).map(
    (column) =>
      `  ${quoteIdentifier(column.name)} ${column.type}${column.constraints ? ` ${column.constraints}` : ""}`,
  );
  return `CREATE TABLE IF NOT EXISTS ${quoteIdentifier(tableName)} (\n${columns.join(",\n")}\n);`;
}

export function createIndexSql(index: (typeof indexes)[number]) {
  return `CREATE INDEX IF NOT EXISTS ${quoteIdentifier(index.name)} ON ${quoteIdentifier(index.table)} (${index.columns.map(quoteIdentifier).join(", ")});`;
}

export function createSchemaSql() {
  const tableSql = (Object.keys(tables) as TableName[]).map((name) => createTableSql(name));
  const indexSql = indexes.map(createIndexSql);
  return [...tableSql, ...indexSql].join("\n");
}
