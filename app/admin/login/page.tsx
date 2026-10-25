import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminSession } from "@/lib/auth";
import { isConfigured } from "@/lib/env";
import { LoginForm } from "@/components/admin/login-form";

export default async function LoginPage() {
  const configured = isConfigured();
  if (configured && (await adminSession(await headers()))) redirect("/admin");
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
          {configured ? (
            <LoginForm />
          ) : (
            <div
              role="status"
              className="rounded-xl border border-primary/30 bg-primary/5 p-5 text-sm leading-7"
            >
              <p className="font-medium">Admin setup is required.</p>
              <p className="mt-2 text-muted-foreground">
                Configure MongoDB, the application URL, an authentication secret, and your admin
                email in <code>.env.local</code>. Then run <code>npm run admin:create</code>. Full
                instructions are in the project README.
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
