"use client";

// Single source of truth for authentication state in the frontend.
// Consumes the Better Auth session (never a hand-rolled cookie/token system).

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export type UserRole = "buyer" | "seller" | "admin";

export interface SessionUser {
  id: string;
  name?: string;
  email?: string;
  role?: UserRole;
  isBlocked?: boolean;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  role?: UserRole;
}

interface AuthContextValue {
  user: SessionUser | null;
  isPending: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, error, refetch } = authClient.useSession();

  const value: AuthContextValue = {
    user: (data?.user as SessionUser | undefined) ?? null,
    isPending,
    error: error ?? null,
    refresh: async () => {
      await refetch();
    },
    signIn: async (email, password) => {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        return { ok: false, error: result.error.message || "Sign in failed" };
      }
      const role = (result.data?.user as SessionUser | undefined)?.role;
      await refetch();
      return { ok: true, role };
    },
    signUp: async ({ name, email, password }) => {
      const result = await authClient.signUp.email({ name, email, password });
      if (result.error) {
        return { ok: false, error: result.error.message || "Registration failed" };
      }
      await refetch();
      return { ok: true };
    },
    signOut: async () => {
      await authClient.signOut();
      await refetch();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

/**
 * Client-side role gate for dashboard pages.
 * Redirects unauthenticated users to /login and wrong-role users to their
 * own dashboard. This is a UX guard only - the backend remains authoritative.
 */
export function useRequireRole(allowedRoles: UserRole[]) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const allowedKey = allowedRoles.join(",");

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const role = (user.role ?? "buyer") as UserRole;
    if (!allowedKey.split(",").includes(role)) {
      router.replace(`/dashboard/${role}`);
    }
  }, [user, isPending, allowedKey, router]);

  const role = (user?.role ?? "buyer") as UserRole;
  return {
    isPending,
    authorized: Boolean(user) && allowedKey.split(",").includes(role),
  };
}
