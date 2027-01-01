"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { dashboardPathForRole, safeRedirectTarget } from "@/lib/navigation";

/**
 * OAuth landing page. Better Auth redirects here after Google sign-in with the
 * session cookie set; we resolve the user's role from the real session and
 * continue to the matching dashboard (or an explicit safe ?redirect target).
 */
export default function OAuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectTarget(searchParams.get("redirect"));
  const { user, isPending } = useAuth();

  useEffect(() => {
    if (isPending) return;

    const redirectToLogin = (errorCode: string) => {
      const params = new URLSearchParams({ error: errorCode });
      if (redirectTo !== "/") params.set("redirect", redirectTo);
      router.replace(`/login?${params.toString()}`);
    };

    if (!user) {
      redirectToLogin("session_not_found");
      return;
    }
    if (user.isBlocked === true) {
      redirectToLogin("account_blocked");
      return;
    }

    const destination =
      redirectTo !== "/" ? redirectTo : dashboardPathForRole(user.role);
    router.replace(destination);
    router.refresh();
  }, [isPending, user, redirectTo, router]);

  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <p className="font-medium text-foreground">Completing Google sign-in…</p>
      <p className="text-sm text-muted-foreground">
        Please wait while we redirect you to your dashboard.
      </p>
    </div>
  );
}
