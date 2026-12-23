import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-8 flex items-center justify-center">
      <div className="max-w-md w-full rounded-xl border border-border bg-card p-6 text-center space-y-3">
        <h1 className="text-2xl font-bold text-foreground">Page not found</h1>
        <p className="text-muted-foreground">The page you are looking for does not exist or has moved.</p>
        <div className="flex justify-center gap-2 pt-2">
          <Link href="/" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Return home
          </Link>
          <Link href="/explore" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground">
            Explore products
          </Link>
        </div>
      </div>
    </main>
  );
}
