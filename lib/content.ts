import "server-only";
import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import initialContent from "@/data/portfolio.json";
import { getDb } from "./db";
import { portfolioSchema } from "./schema";
import { upgradeLegacySkills } from "./skills";

export const defaultContent = portfolioSchema.parse(initialContent);
export const CONTENT_TAG = "portfolio-content";
const readPublished = unstable_cache(
  async () => {
    const row = getDb().prepare("SELECT content FROM portfolio WHERE id = ?").get("main") as
      { content: string } | undefined;
    return row
      ? upgradeLegacySkills(portfolioSchema.parse(JSON.parse(row.content)), defaultContent.skills)
      : defaultContent;
  },
  [
    "published-portfolio",
    createHash("sha256")
      .update(process.env.SQLITE_DB_PATH?.trim() || "data/portfolio.sqlite")
      .digest("hex"),
  ],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

export async function getPortfolio() {
  try {
    return await readPublished();
  } catch {
    console.error("Portfolio database unavailable; displaying the bundled content snapshot.");
    return defaultContent;
  }
}
export async function getEditorContent() {
  const row = getDb()
    .prepare("SELECT content, revision, updatedAt FROM portfolio WHERE id = ?")
    .get("main") as { content: string; revision: number; updatedAt: string } | undefined;
  return {
    content: row
      ? upgradeLegacySkills(portfolioSchema.parse(JSON.parse(row.content)), defaultContent.skills)
      : defaultContent,
    revision: row ? Number(row.revision) : 0,
    updatedAt: row?.updatedAt ?? null,
  };
}
