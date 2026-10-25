import initialContent from "../data/portfolio.json";
import { ensureIndexes, getClient, getDb } from "../lib/db";
import { getServerEnv } from "../lib/env";
import { portfolioSchema } from "../lib/schema";

async function main() {
  getServerEnv();
  const content = portfolioSchema.parse(initialContent);
  const db = await getDb();
  await ensureIndexes();
  const result = await db.collection<{ _id: string }>("portfolio").updateOne(
    { _id: "main" },
    {
      $setOnInsert: { content, revision: 1, updatedAt: new Date(), updatedBy: "initial-import" },
    },
    { upsert: true },
  );
  console.log(
    result.upsertedCount
      ? "Imported the existing portfolio into MongoDB."
      : "Content already exists. No existing content was overwritten.",
  );
}
main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Content import failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.env.MONGODB_URI)
      await getClient()
        .then((client) => client.close())
        .catch(() => {});
  });
