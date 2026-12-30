import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// Never serve database files, source, config, or dotfiles to the browser.
function isBlockedPath(pathname: string) {
  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  if (path.includes("\0") || path.includes("\\")) return true;
  const lower = path.toLowerCase();
  if (/(^|\/)\.[^/]/.test(lower)) return true;
  if (/^\/(data|scripts|lib|docs|tests|components|app|node_modules|public)(\/|$)/.test(lower))
    return true;
  if (
    /\.(sqlite3?|sqlite-wal|sqlite-shm|db|env|pem|key|log|bak|map|ts|tsx|mjs|md|lock|json|toml|ya?ml)$/.test(
      lower,
    )
  )
    return true;
  if (lower.startsWith("/uploads/"))
    return !/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp|gif|avif)$/.test(lower);
  return false;
}

// Authorization lives in server pages and API handlers, not in this proxy.
export function proxy(request: NextRequest) {
  if (isBlockedPath(request.nextUrl.pathname)) {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff" },
    });
  }
  const nonce = randomBytes(16).toString("base64");
  const development = process.env.NODE_ENV !== "production";
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data:",
    "font-src 'self'",
    `connect-src 'self'${development ? " ws: wss:" : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    ...(!development ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  if (request.nextUrl.pathname.startsWith("/admin")) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}
export const config = {
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
