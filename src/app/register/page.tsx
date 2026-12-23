"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSearchParams, useRouter } from "next/navigation";
import { Layers } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

/** Only allow internal redirect targets (prevents open-redirect abuse). */
function safeRedirectTarget(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export default function RegisterPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirectTo = safeRedirectTarget(searchParams.get("redirect"));
  const { signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return; // duplicate-submit protection
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    const result = await signUp({ name: name.trim(), email: email.trim(), password });
    if (!result.ok) {
      setError(result.error ?? "Registration failed");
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
          <h2 className="text-2xl font-bold text-foreground">Create Account</h2>
          <p className="text-muted-foreground">Sign up to start discovering digital assets</p>
        </div>

        {error && (
          <div className="alert alert-error rounded-lg border border-destructive/50 bg-destructive/5 p-4 mb-4">
            <span className="text-sm text-destructive">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
            required
            disabled={loading}
            className="input-premium"
            aria-label="Full name"
          />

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
            placeholder="Password (min. 8 characters)"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
            minLength={8}
            disabled={loading}
            className="input-premium"
            aria-label="Password"
          />

          <Input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
            required
            disabled={loading}
            className="input-premium"
            aria-label="Confirm password"
          />

          <div className="mt-3 text-sm">
            <span className="text-muted-foreground">Role</span>
            <p className="text-sm text-muted-foreground">
              All new accounts are created as <strong>Buyer</strong>.{" "}
              <a href="/dashboard/buyer" className="font-medium text-primary underline transition-colors hover:text-violet-500">
                Apply for Seller status after account creation
              </a>{" "}
              (requires admin approval and completion of the seller application process).
            </p>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating account…" : "Create Account"}
          </Button>
        </form>

        {/* Login link */}
        <div className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <a href="/login" className="font-medium text-primary underline">
            Login
          </a>
        </div>
      </div>
    </main>
  );
}
