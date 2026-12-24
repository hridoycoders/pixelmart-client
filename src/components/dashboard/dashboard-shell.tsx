"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/format";
import { roleLabel } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export type DashboardRole = "buyer" | "seller" | "admin";

interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

const BUYER_NAV: NavItem[] = [
  { key: "overview", label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
  { key: "cart", label: "Your cart", href: "/cart", icon: ShoppingCart },
  { key: "profile", label: "Profile", href: "/profile", icon: UserRound },
  { key: "become-seller", label: "Become a seller", href: "/become-seller", icon: Store },
  { key: "explore", label: "Explore", href: "/explore", icon: Package },
];

const SELLER_NAV: NavItem[] = [
  { key: "overview", label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
  { key: "products", label: "My products", href: "/dashboard/seller/products", icon: Package },
  { key: "new-product", label: "Add product", href: "/dashboard/seller/products/new", icon: Plus },
  { key: "profile", label: "Profile", href: "/profile", icon: UserRound },
  { key: "explore", label: "Explore", href: "/explore", icon: Store },
];

const ADMIN_NAV: NavItem[] = [
  { key: "overview", label: "Overview", href: "/dashboard/admin?tab=overview", icon: LayoutDashboard },
  { key: "users", label: "Users", href: "/dashboard/admin?tab=users", icon: Users },
  { key: "applications", label: "Applications", href: "/dashboard/admin?tab=applications", icon: ClipboardList },
  { key: "products", label: "Products", href: "/dashboard/admin?tab=products", icon: Package },
  { key: "orders", label: "Orders", href: "/dashboard/admin?tab=orders", icon: Store },
  { key: "payments", label: "Payments", href: "/dashboard/admin?tab=payments", icon: CreditCard },
  { key: "reviews", label: "Reviews", href: "/dashboard/admin?tab=reviews", icon: Star },
];

export const ADMIN_TABS = ADMIN_NAV.map((item) => item.key);

function navForRole(role: DashboardRole): NavItem[] {
  if (role === "admin") return ADMIN_NAV;
  if (role === "seller") return SELLER_NAV;
  return BUYER_NAV;
}

function isNavItemActive(item: NavItem, role: DashboardRole, pathname: string, tab: string): boolean {
  if (role === "admin") {
    const activeTab = ADMIN_TABS.includes(tab) ? tab : "overview";
    return item.key === activeTab;
  }
  if (role === "buyer") {
    if (item.href === "/dashboard/buyer") return pathname === "/dashboard/buyer";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }
  // Seller routes: exact match so /products does not stay active on /products/new.
  return pathname === item.href;
}

/**
 * Shared dashboard layout for buyer, seller and admin areas.
 * Renders a sticky sidebar on desktop and a horizontal pill nav on mobile.
 */
export function DashboardShell({
  role,
  children,
}: {
  role: DashboardRole;
  children: ReactNode;
}) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "overview";
  const navItems = navForRole(role);

  const displayName = user?.name?.trim() || user?.email || "Account";
  const email = user?.email ?? "";

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
        {/* Mobile account bar + horizontal navigation */}
        <div className="mb-5 space-y-3 lg:hidden">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-card">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar className="size-9">
                <AvatarFallback>{initials(displayName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                <p className="truncate text-xs text-muted-foreground">{roleLabel(role)}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => void handleSignOut()}
              aria-label="Sign out"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <nav aria-label={`${roleLabel(role)} dashboard`} className="-mx-4 overflow-x-auto px-4 no-scrollbar">
            <div className="flex min-w-max gap-2 pb-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(item, role, pathname, tab);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                      active
                        ? "border-primary/30 bg-primary-soft text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Desktop sidebar */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <div className="flex items-center gap-3">
                <Avatar className="size-10">
                  <AvatarFallback>{initials(displayName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{email}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Badge variant={role === "admin" ? "danger" : role === "seller" ? "accent" : "secondary"}>
                  {roleLabel(role)}
                </Badge>
                <Link
                  href="/"
                  className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  View storefront
                </Link>
              </div>
            </div>

            <nav
              aria-label={`${roleLabel(role)} dashboard`}
              className="rounded-2xl border border-border bg-card p-2 shadow-card"
            >
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(item, role, pathname, tab);
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                          active
                            ? "bg-primary-soft text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon
                          className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")}
                          aria-hidden="true"
                        />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <Button
              variant="outline"
              className="w-full justify-start text-destructive hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
              onClick={() => void handleSignOut()}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </aside>

        <div className="min-w-0 space-y-6 sm:space-y-8">{children}</div>
      </div>
    </div>
  );
}
