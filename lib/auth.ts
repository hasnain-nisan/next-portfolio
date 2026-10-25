import "server-only";
import { createAuth } from "./auth-core";
import { getServerEnv, isConfigured } from "./env";
import { HttpError } from "./http";

let authPromise: ReturnType<typeof createAuth> | undefined;
export function getAuth() {
  if (!authPromise)
    authPromise = createAuth().catch((error) => {
      authPromise = undefined;
      throw error;
    });
  return authPromise;
}
export async function adminSession(headers: Headers) {
  if (!isConfigured()) return null;
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers });
  if (!session || session.user.email.toLowerCase() !== getServerEnv().ADMIN_EMAIL) return null;
  return session;
}
export async function requireAdmin(headers: Headers) {
  if (!isConfigured()) throw new HttpError(503, "Admin access is not configured.");
  const session = await adminSession(headers);
  if (!session) throw new HttpError(401, "Please sign in to continue.");
  return session;
}
