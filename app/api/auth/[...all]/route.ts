import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { apiError, assertSameOrigin, HttpError, readJson } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
async function handle(request: Request) {
  try {
    const path = new URL(request.url).pathname.replace("/api/auth", "");
    const allowed =
      request.method === "GET"
        ? ["/get-session"]
        : ["/sign-in/email", "/sign-out", "/change-password"];
    if (!allowed.includes(path)) throw new HttpError(404, "Endpoint not found.");
    if (request.method === "POST") {
      assertSameOrigin(request);
      const body = await readJson(request, 16 * 1024);
      if (path === "/sign-in/email") {
        const login = z
          .object({
            email: z.email().max(254),
            password: z.string().min(1).max(128),
            rememberMe: z.boolean().optional(),
            callbackURL: z.literal("/admin").optional(),
          })
          .strict()
          .parse(body);
        await rateLimit("login:global", 30, 60);
        await rateLimit(`login:email:${login.email.toLowerCase()}`, 5, 300);
        await rateLimit(`login:ip:${clientKey(request)}`, 10, 60);
      }
      request = new Request(request.url, {
        method: "POST",
        headers: request.headers,
        body: JSON.stringify(body),
      });
    }
    const response = await (await getAuth()).handler(request);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    return apiError(error);
  }
}
export const GET = handle;
export const POST = handle;
