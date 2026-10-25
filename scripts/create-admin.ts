import { createAuth } from "../lib/auth-core";
import { ensureIndexes, getClient, getDb } from "../lib/db";
import { getServerEnv } from "../lib/env";
import { readPassword } from "./password";

async function main() {
  const env = getServerEnv();
  const password =
    process.env.ADMIN_PASSWORD ||
    (await readPassword("New admin password (hidden, at least 14 characters): "));
  if (password.length < 14 || password.length > 128)
    throw new Error("Password must contain 14–128 characters.");
  if (
    !process.env.ADMIN_PASSWORD &&
    password !== (await readPassword("Confirm password (hidden): "))
  )
    throw new Error("Passwords do not match.");
  const db = await getDb();
  await ensureIndexes();
  if (await db.collection("user").findOne({ email: env.ADMIN_EMAIL }))
    throw new Error("This admin already exists. Use the account screen or admin:reset-password.");
  const auth = await createAuth(true);
  await auth.api.signUpEmail({
    body: { name: "Portfolio Admin", email: env.ADMIN_EMAIL, password },
  });
  console.log("Admin created. Public registration remains disabled. Open /admin/login to sign in.");
}
main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Unable to provision admin.");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.env.MONGODB_URI)
      await getClient()
        .then((client) => client.close())
        .catch(() => {});
  });
