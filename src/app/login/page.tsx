"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSearchParams, useRouter } from "next/navigation";
import { Layers } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

/**
 * Only allow internal redirect targets (prevents open-redirect abuse through
 * the ?redirect= query parameter).
 */
function safeRedirectTarget(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export default function LoginPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirectTo = safeRedirectTarget(searchParams.get("redirect"));
  const { signIn, signOut, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return; // duplicate-submit protection
    setLoading(true);
    setError(null);

    const result = await signIn(email.trim(), password);
    if (!result.ok) {
      setError(result.error ?? "Login failed");
      setLoading(false);
      return;
    }
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <main className="min-h-screen bg-background p-8 sm:p-12">
      <div className="max-w-md mx-auto space-y-4">
        <div className="text-center">
          <Layers
            className="size-10 mx-auto mb-4 opacity-50"
            aria-hidden="true"
          />
          <h2 className="text-2xl font-bold text-foreground">Welcome Back</h2>
          <p className="text-muted-foreground">Sign in to your PixelMart account</p>
        </div>

        {user && (
          <div className="rounded-lg border border-border bg-card p-4 text-sm space-y-2">
            <p className="text-foreground">
              You are signed in as <span className="font-medium">{user.email}</span>.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => router.push("/")}>
                Continue
              </Button>
              <Button variant="ghost" size="sm" onClick={() => void signOut()}>
                Sign out
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-error rounded-lg border border-destructive/50 bg-destructive/5 p-4 mb-4">
            <span className="text-sm text-destructive">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
            disabled={loading}
            className="input-premium"
            aria-label="Email"
          />

          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
            disabled={loading}
            className="input-premium"
            aria-label="Password"
          />

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in…" : "Sign In"}
          </Button>
        </form>

        {/* Register link */}
        <div className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <a href="/register" className="font-medium text-primary underline">
            Register
          </a>
        </div>
      </div>
    </main>
  );
}
