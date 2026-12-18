import "server-only";
import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import initialContent from "@/data/portfolio.json";
import { getDb } from "./db";
import { portfolioSchema } from "./schema";
import { upgradeLegacySkills } from "./skills";
import type { PortfolioDocument } from "./content-store";

export const defaultContent = portfolioSchema.parse(initialContent);
export const CONTENT_TAG = "portfolio-content";
const readPublished = unstable_cache(
  async () => {
    const doc = await (
      await getDb()
    )
      .collection<PortfolioDocument>("portfolio")
      .findOne({ _id: "main" });
    return doc
      ? upgradeLegacySkills(portfolioSchema.parse(doc.content), defaultContent.skills)
      : defaultContent;
  },
  [
    "published-portfolio",
    createHash("sha256")
      .update(
        `${process.env.MONGODB_URI ?? "snapshot"}:${process.env.MONGODB_DB ?? "nisan_portfolio"}`,
      )
      .digest("hex"),
  ],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

export async function getPortfolio() {
  if (!process.env.MONGODB_URI) return defaultContent;
  try {
    return await readPublished();
  } catch {
    console.error("Portfolio database unavailable; displaying the bundled content snapshot.");
    return defaultContent;
  }
}
export async function getEditorContent() {
  const doc = await (
    await getDb()
  )
    .collection<PortfolioDocument>("portfolio")
    .findOne({ _id: "main" });
  return {
    content: doc
      ? upgradeLegacySkills(portfolioSchema.parse(doc.content), defaultContent.skills)
      : defaultContent,
    revision: doc?.revision ?? 0,
    updatedAt: doc?.updatedAt.toISOString() ?? null,
  };
}
