import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { CONTENT_TAG, getEditorContent } from "@/lib/content";
import { saveContent } from "@/lib/content-store";
import { getDb } from "@/lib/db";
import { apiError, assertSameOrigin, json, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { savePortfolioSchema } from "@/lib/schema";

export const runtime = "nodejs";
export async function GET(request: Request) {
  try {
    await requireAdmin(request.headers);
    return json(await getEditorContent());
  } catch (error) {
    return apiError(error);
  }
}
export async function PUT(request: Request) {
  try {
    assertSameOrigin(request);
    const session = await requireAdmin(request.headers);
    await rateLimit(`save:${session.user.id}`, 30, 60);
    const { content, revision } = savePortfolioSchema.parse(await readJson(request));
    const doc = await saveContent(await getDb(), content, revision, session.user.id);
    revalidateTag(CONTENT_TAG, { expire: 0 });
    return json({
      content: doc.content,
      revision: doc.revision,
      updatedAt: doc.updatedAt.toISOString(),
    });
  } catch (error) {
    return apiError(error);
  }
}
