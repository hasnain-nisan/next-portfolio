import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminSession } from "@/lib/auth";
import { isConfigured } from "@/lib/env";
import { LoginForm } from "@/components/admin/login-form";

export default async function LoginPage() {
  const configured = isConfigured();
  let databaseUnavailable = false;
  if (configured) {
    let hasSession = false;
    try {
      hasSession = Boolean(await adminSession(await headers()));
    } catch (error) {
      databaseUnavailable = true;
      console.error("Could not check the admin session; database access failed.", error);
    }
    if (hasSession) redirect("/admin");
  }
  return (
    <main className="subtle-grid flex min-h-svh items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-10 inline-flex min-h-11 items-center gap-3 text-sm text-muted-foreground"
        >
          <span className="flex size-10 items-center justify-center rounded-xl border border-primary/30 font-mono text-primary">
            N.
          </span>
          Back to portfolio
        </Link>
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-9">
          <p className="section-eyebrow">Private workspace</p>
          <h1 className="studio-title mt-4 font-semibold">Welcome back.</h1>
          <p className="mt-3 mb-8 text-sm leading-6 text-muted-foreground">
            Manage your story, projects, and conversations.
          </p>
          {databaseUnavailable ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm leading-7"
            >
              <p className="font-medium">Admin sign-in is temporarily unavailable.</p>
              <p className="mt-2 text-muted-foreground">
                The app could not check your sign-in session. Check that the app can create and
                write its SQLite database file (SQLITE_DB_PATH, default data/portfolio.sqlite), then
                reload this page. See the Next.js terminal for the exact error.
              </p>
            </div>
          ) : configured ? (
            <LoginForm />
          ) : (
            <div
              role="status"
              className="rounded-xl border border-primary/30 bg-primary/5 p-5 text-sm leading-7"
            >
              <p className="font-medium">Admin setup is required.</p>
              <p className="mt-2 text-muted-foreground">
                Configure the application URL, an authentication secret, and your admin email in{" "}
                <code>.env.local</code>. SQLite needs no server: the app creates the database file
                automatically. Then run <code>npm run admin:create</code>. Full instructions are in
                the project README.
              </p>
            </div>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Private access only. Public registration is disabled.
        </p>
      </div>
    </main>
  );
}
