import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { apiError, assertSameOrigin, HttpError, json } from "@/lib/http";

export const runtime = "nodejs";
type MessageRow = {
  id: number;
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
    if (cursor && !/^\d+$/.test(cursor)) throw new HttpError(400, "Invalid message cursor.");
    const db = getDb();
    db.prepare("DELETE FROM messages WHERE expiresAt <= ?").run(new Date().toISOString());
    const rows = db
      .prepare(
        cursor
          ? "SELECT id, name, email, subject, message, createdAt FROM messages WHERE id < ? ORDER BY id DESC LIMIT 50"
          : "SELECT id, name, email, subject, message, createdAt FROM messages ORDER BY id DESC LIMIT 50",
      )
      .all(...(cursor ? [Number(cursor)] : [])) as MessageRow[];
    return json({
      messages: rows.map((m) => ({
        id: String(m.id),
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        createdAt: m.createdAt,
      })),
      nextCursor: rows.length === 50 ? String(rows.at(-1)!.id) : null,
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
    if (!id || !/^\d+$/.test(id)) throw new HttpError(400, "Invalid message ID.");
    getDb().prepare("DELETE FROM messages WHERE id = ?").run(Number(id));
    return json({ deleted: true });
  } catch (error) {
    return apiError(error);
  }
}
