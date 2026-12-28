import type { DatabaseSync } from "node:sqlite";
import type { Portfolio } from "./schema";
import { HttpError } from "./http";

export type PortfolioDocument = {
  content: Portfolio;
  revision: number;
  updatedAt: Date;
  updatedBy: string;
};
const conflict = () =>
  new HttpError(409, "Content changed in another session. Reload before saving again.");

export function saveContent(
  db: DatabaseSync,
  content: Portfolio,
  revision: number,
  userId: string,
): PortfolioDocument {
  const updatedAt = new Date();
  db.exec("BEGIN IMMEDIATE");
  try {
    const row = db.prepare("SELECT revision FROM portfolio WHERE id = ?").get("main") as
      { revision: number } | undefined;
    if (!row) {
      if (revision !== 0) throw conflict();
      db.prepare(
        "INSERT INTO portfolio (id, content, revision, updatedAt, updatedBy) VALUES (?, ?, ?, ?, ?)",
      ).run("main", JSON.stringify(content), 1, updatedAt.toISOString(), userId);
    } else {
      if (Number(row.revision) !== revision) throw conflict();
      const result = db
        .prepare(
          "UPDATE portfolio SET content = ?, revision = ?, updatedAt = ?, updatedBy = ? WHERE id = ? AND revision = ?",
        )
        .run(
          JSON.stringify(content),
          revision + 1,
          updatedAt.toISOString(),
          userId,
          "main",
          revision,
        );
      if (Number(result.changes) !== 1) throw conflict();
    }
    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // The transaction may already be closed.
    }
    throw error;
  }
  return { content, revision: revision + 1, updatedAt, updatedBy: userId };
}
