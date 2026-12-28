import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { apiError, assertSameOrigin, HttpError, json } from "@/lib/http";

export const runtime = "nodejs";
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type MessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
};
export async function GET(request: Request) {
  try {
    await requireAdmin(request.headers);
    const cursor = new URL(request.url).searchParams.get("before");
    if (cursor && !uuidPattern.test(cursor)) throw new HttpError(400, "Invalid message cursor.");
    const db = getDb();
    db.prepare("DELETE FROM messages WHERE expiresAt <= ?").run(new Date().toISOString());
    const rows = db
      .prepare(
        cursor
          ? `SELECT id, name, email, subject, message, createdAt FROM messages
             WHERE (createdAt < (SELECT createdAt FROM messages WHERE id = ?))
                OR (createdAt = (SELECT createdAt FROM messages WHERE id = ?) AND id < ?)
             ORDER BY createdAt DESC, id DESC LIMIT 50`
          : "SELECT id, name, email, subject, message, createdAt FROM messages ORDER BY createdAt DESC, id DESC LIMIT 50",
      )
      .all(...(cursor ? [cursor, cursor, cursor] : [])) as MessageRow[];
    return json({
      messages: rows.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        createdAt: m.createdAt,
      })),
      nextCursor: rows.length === 50 ? rows.at(-1)!.id : null,
    });
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request.headers);
    const id = new URL(request.url).searchParams.get("id");
    if (!id || !uuidPattern.test(id)) throw new HttpError(400, "Invalid message ID.");
    getDb().prepare("DELETE FROM messages WHERE id = ?").run(id);
    return json({ deleted: true });
  } catch (error) {
    return apiError(error);
  }
}
