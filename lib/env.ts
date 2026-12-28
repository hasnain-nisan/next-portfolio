import { z } from "zod";

const schema = z.object({
  BETTER_AUTH_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  ADMIN_EMAIL: z.email().transform((v) => v.toLowerCase()),
});
export function getServerEnv() {
  const result = schema.safeParse(process.env);
  if (!result.success)
    throw new Error("Server setup incomplete. Check the environment variables in .env.example.");
  const url = new URL(result.data.BETTER_AUTH_URL);
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:")
    throw new Error("Production requires an HTTPS application URL.");
  if (url.pathname !== "/" || url.username || url.password)
    throw new Error("BETTER_AUTH_URL must be an origin without a path or credentials.");
  return result.data;
}
export function isConfigured() {
  return Boolean(
    process.env.BETTER_AUTH_URL && process.env.BETTER_AUTH_SECRET && process.env.ADMIN_EMAIL,
  );
}
export function siteOrigin() {
  return new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000").origin;
}
