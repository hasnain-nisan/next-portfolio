import initialContent from "../data/portfolio.json";
import { closeDb, ensureSchema, getDb } from "../lib/db";
import { getServerEnv } from "../lib/env";
import { portfolioSchema } from "../lib/schema";

async function main() {
  getServerEnv();
  const content = portfolioSchema.parse(initialContent);
  ensureSchema();
  const result = getDb()
    .prepare(
      "INSERT OR IGNORE INTO portfolio (id, content, revision, updatedAt, updatedBy) VALUES (?, ?, ?, ?, ?)",
    )
    .run("main", JSON.stringify(content), 1, new Date().toISOString(), "initial-import");
  console.log(
    Number(result.changes)
      ? "Imported the existing portfolio into SQLite."
      : "Content already exists. No existing content was overwritten.",
  );
}
main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Content import failed.");
    process.exitCode = 1;
  })
  .finally(() => {
    try {
      closeDb();
    } catch {
      // The database may never have been opened.
    }
  });
