import { hashPassword } from "better-auth/crypto";
import { closeDb, ensureSchema, getDb } from "../lib/db";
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
  ensureSchema();
  const db = getDb();
  const user = db.prepare('SELECT id FROM "user" WHERE email = ?').get(env.ADMIN_EMAIL) as
    { id: string } | undefined;
  if (!user) throw new Error("Admin not found. Run admin:create first.");
  const result = db
    .prepare('UPDATE "account" SET password = ?, updatedAt = ? WHERE userId = ? AND providerId = ?')
    .run(await hashPassword(password), new Date().toISOString(), user.id, "credential");
  if (!Number(result.changes)) throw new Error("Credential account not found.");
  db.prepare('DELETE FROM "session" WHERE userId = ?').run(user.id);
  console.log("Password reset. All existing admin sessions were revoked.");
}
main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Password reset failed.");
    process.exitCode = 1;
  })
  .finally(() => {
    try {
      closeDb();
    } catch {
      // The database may never have been opened.
    }
  });
