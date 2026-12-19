"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { usePixelMartTheme } from "@/components/providers/theme-provider";
import Link from "next/link";
import { Layers, Moon, Sun, User, LogOut } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function DashboardTopNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { theme, setTheme } = usePixelMartTheme();

  let userRole = "buyer";
  try {
    const roleMatch = document.cookie.match(/better-auth\.user\.role=([^;]+)/);
    if (roleMatch) {
      userRole = roleMatch[1] as "buyer" | "seller" | "admin";
    }
  } catch {}

  const handleThemeClick = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header
      className="flex items-center justify-between px-4 py-3 border-b border-border/70 bg-background/80 backdrop-blur"
    >
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2"
          aria-label="PixelMart home"
        >
          <span
            className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/90 text-white shadow-sm"
          >
            <Layers className="size-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight">PixelMart</span>
        </Link>

        <h2 className="text-sm font-medium text-foreground">
          {userRole.charAt(0).toUpperCase() + userRole.slice(1)} Dashboard</h2>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleThemeClick}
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

        <div className="relative">
          <Button
            asChild
            className="flex items-center gap-2"
            onClick={() => console.log("Open profile")}
            aria-label="User profile"
          >
            <Button
              asChild
              size="icon"
              className="p-0"
              aria-label="User menu"
            >
              <Avatar>
                <AvatarImage
                  src="/placeholder-avatar.svg"
                  alt="User"
                />
                <AvatarFallback>
                  {userRole.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </Button>

          <div
            className="absolute right-0 mt-2 w-44 rounded-lg border border-border/80 bg-background/95 backdrop-blur p-3 min-w-32"
            aria-label="User menu"
          >
            <Link
              href="/dashboard/buyer/profile"
              className="block text-sm font-medium text-foreground mb-2 hover:text-primary"
            >
              Profile
            </Link>
            <Link
              href="/dashboard/buyer/settings"
              className="block text-sm text-muted-foreground mb-2 hover:text-muted-foreground"
            >
              Settings
            </Link>
            <Button
              asChild
              size="icon"
              className="mt-2 p-0"
              onClick={() => {
                document.cookie =
                  "better-auth.session_token=; path=/; max-age=0; same-site=strict";
                document.cookie =
                  "better-auth.user.role=; path=/; max-age=0; same-site=strict";
                window.location.href = "/login";
              }}
              aria-label="Logout"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}