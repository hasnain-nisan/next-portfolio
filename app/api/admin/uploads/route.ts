import { requireAdmin } from "@/lib/auth";
import { apiError, assertSameOrigin, HttpError, json } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES, saveImageUpload } from "@/lib/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const session = await requireAdmin(request.headers);
    await rateLimit(`upload:${session.user.id}`, 30, 60);
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data"))
      throw new HttpError(415, "Send multipart form data.");
    if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES + 64 * 1024)
      throw new HttpError(413, "Image is too large. Use a file up to 5 MB.");
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new HttpError(400, "Invalid upload form.");
    }
    const file = form.get("file");
    if (!(file instanceof File)) throw new HttpError(400, "Choose an image file.");
    const upload = await saveImageUpload(file, session.user.id);
    return json(upload, 201);
  } catch (error) {
    return apiError(error);
  }
}
