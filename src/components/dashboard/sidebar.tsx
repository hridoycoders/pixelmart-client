"use client";

import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { usePixelMartTheme } from "@/components/providers/theme-provider";
import Link from "next/link";
import { Layers, Moon, Sun, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { theme, setTheme } = usePixelMartTheme();

  let userRole = "buyer";
  try {
    const roleMatch = document.cookie.match(/better-auth\.user\.role=([^;]+)/);
    if (roleMatch) {
      userRole = roleMatch[1] as "buyer" | "seller" | "admin";
    }
  } catch {}

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(path + "/");

  const sidebarItems = {
    buyer: [
      { label: "Purchases", href: "/dashboard/buyer/purchases" },
      { label: "Reviews", href: "/dashboard/buyer/reviews" },
      { label: "Profile", href: "/dashboard/buyer/profile" },
    ],
    seller: [
      { label: "Products", href: "/dashboard/seller/products" },
      { label: "Sales", href: "/dashboard/seller/sales" },
      { label: "Earnings", href: "/dashboard/seller/earnings" },
      { label: "Reviews", href: "/dashboard/seller/reviews" },
      { label: "Profile", href: "/dashboard/seller/profile" },
    ],
    admin: [
      { label: "Users", href: "/dashboard/admin/users" },
      { label: "Sellers", href: "/dashboard/admin/sellers" },
      { label: "Products", href: "/dashboard/admin/products" },
      { label: "Orders", href: "/dashboard/admin/orders" },
      { label: "Payments", href: "/dashboard/admin/payments" },
      { label: "Reviews", href: "/dashboard/admin/reviews" },
    ],
  };

  const items = (sidebarItems as { [key: string]: { label: string; href: string }[] })[
    userRole
  ] || sidebarItems.buyer;

  const sidebarClassName =
    "fixed left-0 inset-y-0 z-40 w-64 flex flex-col border-r border-border/80 bg-background/95 backdrop-blur transition-transform duration-300 transform";

  const sidebarClasses =
    pathname.startsWith("/dashboard/")
      ? sidebarClassName + " translate-x-0"
      : sidebarClassName + " -translate-x-full";

  return (
    <aside
      className={sidebarClasses}
      aria-label="Dashboard sidebar"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/70 bg-background/80">
        <h2 className="text-sm font-medium text-foreground">
          {userRole.charAt(0).toUpperCase() + userRole.slice(1)} Dashboard</h2>
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="rounded-full p-1.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors"
        >
          <Moon
            className="size-4.5 shrink-0"
            style={{ color: theme === "dark" ? "currentColor" : "var(--primary)" }}
          />
          <Sun
            className="size-4.5 shrink-0 hidden"
            style={{ color: theme === "light" ? "currentColor" : "var(--primary)" }}
          />
        </button>
      </div>

      <nav className="flex-1 flex flex-col gap-2 px-2 pt-1">
        <Button
          asChild
          size="icon"
          className="absolute right-2 top-2 p-0"
          onClick={() => router.push("/")}
          aria-label="Close sidebar"
        >
          <Layers className="size-4" aria-hidden="true" />
        </Button>

        {items.map((item, index) => (
          <Link
            key={index}
            href={item.href}
            className={
              `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(item.href) ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-primary"
              }`
            }
            aria-label={item.label}
          >
            <User className="size-4 mr-2" aria-hidden="true" />
            {item.label}
          </Link>
        ))}

        <div className="border-t border-border/60 my-4" />

        <Button
          asChild
          size="icon"
          onClick={() => {
            document.cookie =
              "better-auth.session_token=; path=/; max-age=0; same-site=strict";
            document.cookie =
              "better-auth.user.role=; path=/; max-age=0; same-site=strict";
            router.push("/login");
          }}
          aria-label="Logout"
        >
          <LogOut className="size-4 mr-2" aria-hidden="true" />
        </Button>
      </nav>
    </aside>
  );
}