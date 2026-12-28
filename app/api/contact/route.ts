import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { isConfigured } from "@/lib/env";
import { apiError, assertSameOrigin, HttpError, json, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/schema";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    if (!isConfigured())
      throw new HttpError(503, "Messages are unavailable. Please use the email link instead.");
    const data = contactSchema.parse(await readJson(request, 16 * 1024));
    if (data.website) return json({ message: "Thank you for your message." }, 202);
    await rateLimit("contact:global", 50, 60);
    await rateLimit(`contact:ip:${clientKey(request)}`, 10, 600);
    await rateLimit(`contact:email:${data.email.toLowerCase()}`, 3, 3600);
    const { website: _website, ...message } = data;
    void _website;
    const db = getDb();
    const now = new Date();
    db.prepare("DELETE FROM messages WHERE expiresAt <= ?").run(now.toISOString());
    db.prepare(
      "INSERT INTO messages (id, name, email, subject, message, createdAt, expiresAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(
      randomUUID(),
      message.name,
      message.email,
      message.subject,
      message.message,
      now.toISOString(),
      new Date(now.getTime() + 90 * 86400_000).toISOString(),
    );
    return json({ message: "Your message has been received. Thank you for reaching out." }, 201);
  } catch (error) {
    return apiError(error);
  }
}
