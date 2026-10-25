import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { apiError, assertSameOrigin, HttpError, json } from "@/lib/http";

export const runtime = "nodejs";
export async function GET(request: Request) {
  try {
    await requireAdmin(request.headers);
    const cursor = new URL(request.url).searchParams.get("before");
    if (cursor && !/^[a-f\d]{24}$/i.test(cursor))
      throw new HttpError(400, "Invalid message cursor.");
    const messages = await (
      await getDb()
    )
      .collection("messages")
      .find(cursor ? { _id: { $lt: new ObjectId(cursor) } } : {})
      .sort({ _id: -1 })
      .limit(50)
      .toArray();
    return json({
      messages: messages.map((m) => ({
        id: m._id.toHexString(),
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        createdAt: m.createdAt.toISOString(),
      })),
      nextCursor: messages.length === 50 ? messages.at(-1)!._id.toHexString() : null,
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
    if (!id || !/^[a-f\d]{24}$/i.test(id)) throw new HttpError(400, "Invalid message ID.");
    await (await getDb()).collection("messages").deleteOne({ _id: new ObjectId(id) });
    return json({ deleted: true });
  } catch (error) {
    return apiError(error);
  }
}
