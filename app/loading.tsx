export default function Loading() {
  return (
    <main className="page-width flex min-h-svh items-center justify-center" aria-busy="true">
      <p role="status" className="text-sm text-muted-foreground">
        Loading portfolio…
      </p>
    </main>
  );
}
