import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-8 flex items-center justify-center">
      <div className="max-w-md w-full rounded-xl border border-border bg-card p-6 text-center space-y-3">
        <h1 className="text-2xl font-bold text-foreground">Unauthorized</h1>
        <p className="text-muted-foreground">
          Your account does not have access to this page. If you believe this is a mistake, sign in with an account
          that has the required role.
        </p>
        <div className="flex justify-center gap-2 pt-2">
          <Link href="/login" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Sign in
          </Link>
          <Link href="/" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}
