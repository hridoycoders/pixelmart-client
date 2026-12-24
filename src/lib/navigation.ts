import type { UserRole } from "@/components/providers/auth-provider";

/** Dashboard landing path for a role (defaults to buyer). */
export function dashboardPathForRole(role: string | null | undefined): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export function roleLabel(role: string | null | undefined): string {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Seller";
  return "Buyer";
}

export function isRole(value: string | null | undefined): value is UserRole {
  return value === "buyer" || value === "seller" || value === "admin";
}

/**
 * Only allow internal redirect targets (prevents open-redirect abuse through
 * the ?redirect= query parameter).
 */
export function safeRedirectTarget(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}
