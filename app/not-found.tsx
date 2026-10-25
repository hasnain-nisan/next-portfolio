import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return (
    <main className="page-width flex min-h-screen flex-col items-center justify-center gap-6 text-center">
      <p className="section-eyebrow">404</p>
      <h1 className="text-4xl font-semibold">This page wandered off.</h1>
      <p className="text-muted-foreground">Let&apos;s get you back to the portfolio.</p>
      <Button asChild>
        <Link href="/">Back home</Link>
      </Button>
    </main>
  );
}
