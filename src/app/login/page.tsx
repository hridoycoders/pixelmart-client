"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { oauthErrorMessage } from "@/lib/auth-errors";
import { dashboardPathForRole, safeRedirectTarget } from "@/lib/navigation";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.23 0 5.94-1.07 7.92-2.9l-3.87-3c-1.07.72-2.44 1.15-4.05 1.15-3.11 0-5.75-2.1-6.69-4.93H1.31v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.31 14.32A7.2 7.2 0 0 1 4.93 12c0-.81.14-1.59.38-2.32v-3.1H1.31A12 12 0 0 0 0 12c0 1.94.46 3.77 1.31 5.42l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.93 1.19 15.23 0 12 0A12 12 0 0 0 1.31 6.58l4 3.1C6.25 6.85 8.89 4.75 12 4.75Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirectTo = safeRedirectTarget(searchParams.get("redirect"));
  const { signIn, signOut, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<"email" | "google" | null>(null);
  const [error, setError] = useState<string | null>(() =>
    oauthErrorMessage(searchParams.get("error"), searchParams.get("error_description")),
  );
  const busy = loading !== null;

  const registerHref =
    redirectTo !== "/" ? `/register?redirect=${encodeURIComponent(redirectTo)}` : "/register";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return; // duplicate-submit protection
    setLoading("email");
    setError(null);

    const result = await signIn(email.trim(), password);
    if (!result.ok) {
      setError(result.error ?? "Login failed");
      setLoading(null);
      return;
    }
    const destination =
      redirectTo !== "/" ? redirectTo : dashboardPathForRole(result.role);
    router.push(destination);
    router.refresh();
  };

  const handleGoogleSignIn = async () => {
    if (busy) return; // duplicate-submit protection
    setLoading("google");
    setError(null);

    // Better Auth redirects the browser back to these client URLs after the
    // OAuth callback. They must be on a trusted origin (CLIENT_ORIGIN).
    const origin = window.location.origin;
    const callbackUrl = new URL("/auth/callback", origin);
    const errorUrl = new URL("/login", origin);
    if (redirectTo !== "/") {
      callbackUrl.searchParams.set("redirect", redirectTo);
      errorUrl.searchParams.set("redirect", redirectTo);
    }

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackUrl.toString(),
        errorCallbackURL: errorUrl.toString(),
      });
      if (result?.error) {
        setError(
          oauthErrorMessage(result.error.code) ||
            result.error.message ||
            "Google sign-in could not be started.",
        );
        setLoading(null);
        return;
      }
      if (result?.data && result.data.redirect === false) {
        setError("Google sign-in could not be started. Please try again.");
        setLoading(null);
      }
      // On redirect:true Better Auth navigates the browser to Google; keep the
      // loading state visible until the page unloads.
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Google sign-in could not be started. Please try again.",
      );
      setLoading(null);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to PixelMart"
      description="Access your orders, downloads, cart and creator tools."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href={registerHref}
            className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Create one
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        {user ? (
          <Alert tone="info" title="You are already signed in">
            <p>
              Signed in as <span className="font-semibold">{user.email}</span>.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(dashboardPathForRole(user.role))}
              >
                Continue
              </Button>
              <Button variant="ghost" size="sm" onClick={() => void signOut()}>
                Sign out
              </Button>
            </div>
          </Alert>
        ) : null}

        {error ? <Alert tone="error">{error}</Alert> : null}

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => void handleGoogleSignIn()}
          disabled={busy}
        >
          {loading === "google" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <GoogleIcon />
          )}
          {loading === "google" ? "Redirecting to Google…" : "Continue with Google"}
        </Button>

        <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          <span className="h-px flex-1 bg-border" aria-hidden="true" />
          <span>or sign in with email</span>
          <span className="h-px flex-1 bg-border" aria-hidden="true" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="field-label">
              Email address
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              required
              disabled={busy}
              aria-label="Email"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="field-label">
              Password
            </label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
                disabled={busy}
                className="pr-11"
                aria-label="Password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={busy} className="w-full" size="lg">
            {loading === "email" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="size-4" aria-hidden="true" />
            )}
            {loading === "email" ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          New accounts are created as buyers. You can apply for a seller account after signing in.
        </p>
      </div>
    </AuthShell>
  );
}
