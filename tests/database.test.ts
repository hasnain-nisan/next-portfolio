import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import initial from "../data/portfolio.json";
import { portfolioSchema } from "../lib/schema";
import { saveContent } from "../lib/content-store";
import { createAuth } from "../lib/auth-core";
import { closeDb, ensureSchema, getDb } from "../lib/db";
import { rateLimit } from "../lib/rate-limit";

let dir: string;
let db: DatabaseSync;
before(() => {
  dir = mkdtempSync(join(tmpdir(), "portfolio-sqlite-"));
  process.env.SQLITE_DB_PATH = join(dir, "test.sqlite");
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.BETTER_AUTH_SECRET = "test-secret-32-characters-long-not-production";
  process.env.ADMIN_EMAIL = "admin@example.com";
  ensureSchema();
  db = getDb();
});
after(() => {
  closeDb();
  rmSync(dir, { recursive: true, force: true });
});

test("SQLite content persists and stale edits are rejected", () => {
  const content = portfolioSchema.parse(initial);
  const first = saveContent(db, content, 0, "admin");
  assert.equal(first.revision, 1);
  assert.throws(() => saveContent(db, content, 0, "stale-admin"), { status: 409 });
  assert.equal(saveContent(db, content, 1, "a").revision, 2);
  assert.throws(() => saveContent(db, content, 1, "b"), { status: 409 });
  const row = db.prepare("SELECT revision FROM portfolio WHERE id = ?").get("main") as {
    revision: number;
  };
  assert.equal(Number(row.revision), 2);
});

test("rate limits are shared through SQLite and reject excess requests", async () => {
  await rateLimit("test-limit", 2, 60);
  await rateLimit("test-limit", 2, 60);
  await assert.rejects(rateLimit("test-limit", 2, 60), { status: 429 });
});

test("admin signup is CLI-only, password is hashed, sessions validate and logout revokes them", async () => {
  const provision = await createAuth(true);
  const password = "private-test-password-very-long";
  await provision.api.signUpEmail({
    body: { email: "admin@example.com", name: "Admin", password },
  });
  const auth = await createAuth();
  await assert.rejects(
    auth.api.signUpEmail({ body: { email: "other@example.com", name: "Other", password } }),
  );
  const account = db
    .prepare('SELECT password FROM "account" WHERE providerId = ?')
    .get("credential") as { password: string } | undefined;
  assert.ok(account?.password && account.password !== password);
  const response = await auth.handler(
    new Request("http://localhost:3000/api/auth/sign-in/email", {
      method: "POST",
      headers: { origin: "http://localhost:3000", "content-type": "application/json" },
      body: JSON.stringify({ email: "admin@example.com", password }),
    }),
  );
  assert.equal(response.status, 200);
  const cookie = response.headers.get("set-cookie");
  assert.ok(cookie?.includes("HttpOnly"));
  assert.ok(cookie?.includes("SameSite=Lax"));
  const headers = new Headers({ cookie: cookie!.split(";")[0], origin: "http://localhost:3000" });
  const session = await auth.api.getSession({ headers });
  assert.equal(session?.user.email, "admin@example.com");
  const logout = await auth.handler(
    new Request("http://localhost:3000/api/auth/sign-out", {
      method: "POST",
      headers: new Headers({ ...Object.fromEntries(headers), "content-type": "application/json" }),
      body: "{}",
    }),
  );
  assert.equal(logout.status, 200);
  assert.equal(await auth.api.getSession({ headers }), null);
});
