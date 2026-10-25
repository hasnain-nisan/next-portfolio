import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getClient, getDb } from "./db";
import { getServerEnv } from "./env";

// Provisioning is available only to the local CLI, never to the HTTP handler.
export async function createAuth(provisioning = false) {
  const env = getServerEnv();
  const db = await getDb();
  return betterAuth({
    appName: "Nisan Portfolio",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [new URL(env.BETTER_AUTH_URL).origin],
    database: mongodbAdapter(
      db,
      process.env.MONGODB_TRANSACTIONS === "true" ? { client: await getClient() } : {},
    ),
    emailAndPassword: {
      enabled: true,
      disableSignUp: !provisioning,
      minPasswordLength: 14,
      maxPasswordLength: 128,
      autoSignIn: false,
    },
    session: {
      expiresIn: 60 * 60 * 8,
      updateAge: 60 * 60,
      freshAge: 60 * 15,
      cookieCache: { enabled: false },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 60,
      customRules: { "/sign-in/email": { window: 60, max: 5 } },
    },
    advanced: {
      useSecureCookies: new URL(env.BETTER_AUTH_URL).protocol === "https:",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (user.email.toLowerCase() !== env.ADMIN_EMAIL) return false;
            return { data: user };
          },
        },
      },
    },
  });
}
