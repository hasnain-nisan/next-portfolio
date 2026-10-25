import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient } from "mongodb";
import initial from "../data/portfolio.json";
import { portfolioSchema } from "../lib/schema";
import { saveContent } from "../lib/content-store";
import { createAuth } from "../lib/auth-core";
import { ensureIndexes, getClient } from "../lib/db";
import { rateLimit } from "../lib/rate-limit";

let mongo: MongoMemoryServer;
let client: MongoClient;
before(
  async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    process.env.MONGODB_DB = "portfolio_test";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";
    process.env.BETTER_AUTH_SECRET = "test-secret-32-characters-long-not-production";
    process.env.ADMIN_EMAIL = "admin@example.com";
    client = await new MongoClient(mongo.getUri()).connect();
    await ensureIndexes();
  },
  { timeout: 300000 },
);
after(async () => {
  if (client) await client.close();
  if (mongo) {
    await (await getClient()).close();
    await mongo.stop();
  }
});

test("MongoDB content persists and stale concurrent edits are rejected", async () => {
  const db = client.db("portfolio_test"),
    content = portfolioSchema.parse(initial);
  const first = await saveContent(db, content, 0, "admin");
  assert.equal(first.revision, 1);
  await assert.rejects(saveContent(db, content, 0, "stale-admin"), { status: 409 });
  const results = await Promise.allSettled([
    saveContent(db, content, 1, "a"),
    saveContent(db, content, 1, "b"),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(results.filter((r) => r.status === "rejected").length, 1);
  assert.equal((await db.collection("portfolio").findOne({ _id: "main" as never }))?.revision, 2);
});

test("rate limits are shared through MongoDB and reject excess requests", async () => {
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
  const account = await client
    .db("portfolio_test")
    .collection("account")
    .findOne({ providerId: "credential" });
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
