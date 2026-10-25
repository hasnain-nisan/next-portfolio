"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page-width flex min-h-screen flex-col items-center justify-center gap-5 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong.</h1>
      <p className="text-muted-foreground">Please try loading the page again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
