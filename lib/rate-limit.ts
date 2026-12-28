import { createHmac } from "node:crypto";
import { getDb } from "./db";
import { getServerEnv } from "./env";
import { HttpError } from "./http";

export async function rateLimit(key: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const bucket = Math.floor(now / (windowSeconds * 1000));
  const id = createHmac("sha256", getServerEnv().BETTER_AUTH_SECRET)
    .update(`${key}:${bucket}`)
    .digest("hex");
  const db = getDb();
  db.prepare("DELETE FROM limits WHERE expiresAt <= ?").run(now);
  db.prepare(
    "INSERT INTO limits (key, count, expiresAt) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1",
  ).run(id, (bucket + 1) * windowSeconds * 1000);
  const row = db.prepare("SELECT count FROM limits WHERE key = ?").get(id) as
    { count: number } | undefined;
  if (!row || Number(row.count) > max)
    throw new HttpError(
      429,
      "Too many requests. Please try again later.",
      Math.ceil(((bucket + 1) * windowSeconds * 1000 - now) / 1000),
    );
}
export function clientKey(request: Request) {
  const header = process.env.TRUSTED_IP_HEADER;
  // Without a configured trusted proxy, use a shared bucket rather than trusting spoofable headers.
  return header
    ? request.headers.get(header)?.split(",")[0]?.trim().slice(0, 100) || "shared"
    : "shared";
}
