import { hashPassword } from "better-auth/crypto";
import { ensureIndexes, getClient, getDb } from "../lib/db";
import { getServerEnv } from "../lib/env";
import { readPassword } from "./password";

async function main() {
  const env = getServerEnv();
  const password =
    process.env.ADMIN_PASSWORD ||
    (await readPassword("Replacement password (hidden, at least 8 characters): "));
  if (password.length < 8 || password.length > 128)
    throw new Error("Password must contain 8–128 characters.");
  if (
    !process.env.ADMIN_PASSWORD &&
    password !== (await readPassword("Confirm replacement password (hidden): "))
  )
    throw new Error("Passwords do not match.");
  const db = await getDb();
  await ensureIndexes();
  const user = await db.collection("user").findOne({ email: env.ADMIN_EMAIL });
  if (!user) throw new Error("Admin not found. Run admin:create first.");
  // Better Auth's Mongo adapter maps string IDs to Mongo ObjectIds.
  const userId = user._id.toString();
  const result = await db
    .collection("account")
    .updateOne(
      { userId: { $in: [user._id, userId] }, providerId: "credential" },
      { $set: { password: await hashPassword(password), updatedAt: new Date() } },
    );
  if (!result.matchedCount) throw new Error("Credential account not found.");
  await db.collection("session").deleteMany({ userId: { $in: [user._id, userId] } });
  console.log("Password reset. All existing admin sessions were revoked.");
}
main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Password reset failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.env.MONGODB_URI)
      await getClient()
        .then((client) => client.close())
        .catch(() => {});
  });
