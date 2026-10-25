import { createHmac } from "node:crypto";
import { getDb } from "./db";
import { getServerEnv } from "./env";
import { HttpError } from "./http";

type Limit = { _id: string; count: number; expiresAt: Date };
export async function rateLimit(key: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const bucket = Math.floor(now / (windowSeconds * 1000));
  const id = createHmac("sha256", getServerEnv().BETTER_AUTH_SECRET)
    .update(`${key}:${bucket}`)
    .digest("hex");
  const limits = (await getDb()).collection<Limit>("limits");
  let result;
  try {
    result = await limits.findOneAndUpdate(
      { _id: id },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((bucket + 1) * windowSeconds * 1000) },
      },
      { upsert: true, returnDocument: "after" },
    );
  } catch (error) {
    // Concurrent first writes can race on the unique _id; retry the existing bucket.
    if ((error as { code?: number }).code !== 11000) throw error;
    result = await limits.findOneAndUpdate(
      { _id: id },
      { $inc: { count: 1 } },
      { returnDocument: "after" },
    );
  }
  if (!result || result.count > max)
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
