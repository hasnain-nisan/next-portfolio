"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="page-width flex min-h-screen flex-col items-center justify-center gap-5 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong.</h1>
      <p className="text-muted-foreground">Please try loading the page again.</p>
      <Button onClick={retry}>Try again</Button>
    </main>
  );
}
