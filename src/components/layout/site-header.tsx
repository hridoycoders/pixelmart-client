"use client";

import Link from "next/link";
import { Layers, Moon, Sun, LogOut, User, Search, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePixelMartTheme } from "@/components/providers/theme-provider";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { siteConfig } from "@/lib/site";
import { useEffect, useState } from "react";

export function SiteHeader() {
  const { theme, setTheme } = usePixelMartTheme();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Authentication state is read from cookies AFTER mount only:
  // `document` is not available during server rendering / prerendering.
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<"buyer" | "seller" | "admin" | null>(null);

  useEffect(() => {
    // Check cookies for authentication status - use string methods, no regex
    const cookieString = document.cookie || "";
    const cookies = cookieString.split(";");
    for (const cookie of cookies) {
      const trimmed = cookie.trim();
      if (trimmed.startsWith("session_token=")) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronizing with an external system (document.cookie) once after mount; required for SSR safety
        setIsLoggedIn(true);
        // Extract role from cookie using string methods
        const rolePrefix = "better-auth.user.role=";
        const roleIndex = cookieString.indexOf(rolePrefix);
        if (roleIndex > -1) {
          const roleStart = roleIndex + rolePrefix.length;
          const roleEnd = cookieString.indexOf(";", roleStart);
          const roleValue = roleEnd > -1
            ? cookieString.substring(roleStart, roleEnd)
            : cookieString.substring(roleStart);
          setUserRole(roleValue as "buyer" | "seller" | "admin");
        }
        break;
      }
    }
  }, []);

  const themeToggle = (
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
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobileMenu = () => setMobileOpen(false);
  const openMobileMenu = () => setMobileOpen(true);

  const navLinks = isLoggedIn
    ? [
        { label: "Home", href: "/", exclusive: false },
        { label: "Explore", href: "/explore", exclusive: false },
        {
          label: "Dashboard",
          href: "/dashboard/buyer",
          exclusive: false,
          ...(userRole === "seller" ? { href: "/dashboard/seller" } : {}),
          ...(userRole === "admin" ? { href: "/dashboard/admin" } : {}),
        },
        { label: "Logout", href: "/api/auth/logout", exclusive: true },
      ]
    : [
        { label: "Home", href: "/", exclusive: false },
        { label: "Explore Products", href: "/explore", exclusive: false },
        { label: "Become a Seller", href: "/become-seller", exclusive: false },
        { label: "Login", href: "/login", exclusive: true },
        { label: "Register", href: "/register", exclusive: true },
      ];

  const isExclusiveLink = (link: { exclusive: boolean; href: string }) => link.exclusive;

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          aria-label="PixelMart home"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/90 text-white shadow-sm">
            <Layers className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{siteConfig.name}</span>
          <span className="hidden rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary sm:inline">
            Phase 1
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navLinks.map((link, index) => (
            <Link
              key={index}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              {...(link.exclusive && { style: { display: "none" } })}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {themeToggle}

          <Button
            asChild
            size="icon"
            className="md:hidden flex items-center gap-2 p-1 rounded-lg hover:bg-muted"
            onClick={openMobileMenu}
            aria-label="Open menu"
          >
            <Layers className="size-4" aria-hidden="true" />
          </Button>

          <div className="relative w-40">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground"
            />
            <input
              type="search"
              placeholder="Search products…"
              className="pl-7 h-8 rounded-lg border border-background bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors"
              defaultValue={searchParams.get("q") || ""}
            />
          </div>
        </div>

        {isLoggedIn ? (
          <nav className="fixed inset-0 z-40 hidden md:block flex flex-col pt-16 pb-8 mx-4 bg-background/95 backdrop-blur border-t border-border/60">
            <Button
              asChild
              size="icon"
              className="absolute right-2 top-2 p-0"
              onClick={closeMobileMenu}
              aria-label="Close menu"
            >
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>
            <ul className="flex-1 flex flex-col gap-4 text-lg">
              {navLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    href={link.href}
                    className="font-medium text-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-border/60">
              {isLoggedIn ? (
                <Button
                  asChild
                  size="lg"
                  onClick={closeMobileMenu}
                  className="w-full text-left pb-2 text-sm font-medium text-primary"
                >
                  {userRole === "admin"
                    ? "Admin Dashboard"
                    : userRole === "seller"
                      ? "Seller Dashboard"
                      : "Buyer Dashboard"}
                </Button>
              ) : (
                <>
                  <Button
                    size="lg"
                    onClick={closeMobileMenu}
                    className="w-full text-left pb-2 text-sm font-medium text-primary"
                  >
                    Login
                  </Button>
                  <Button
                    size="lg"
                    onClick={closeMobileMenu}
                    className="w-full text-left pb-2 text-sm font-medium text-primary"
                    style={{ marginTop: "0.5rem" }}
                  >
                    Register
                  </Button>
                </>
              )}
            </div>
          </nav>
        ) : (
          <nav className="fixed inset-0 z-40 hidden md:block flex flex-col pt-16 pb-8 mx-4 bg-background/95 backdrop-blur border-t border-border/60">
            <Button
              asChild
              size="icon"
              className="absolute right-2 top-2 p-0"
              onClick={closeMobileMenu}
              aria-label="Close menu"
            >
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>
            <ul className="flex-1 flex flex-col gap-4 text-lg">
              {navLinks
                .filter((link) => !link.exclusive)
                .map((link, index) => (
                  <li key={index}>
                    <Link
                      href={link.href}
                      className="font-medium text-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))
              }
            </ul>
            <div className="mt-4 pt-4 border-t border-border/60">
              <Button
                size="lg"
                onClick={closeMobileMenu}
                className="w-full text-left pb-2 text-sm font-medium text-primary"
              >
                Login
              </Button>
              <Button
                size="lg"
                onClick={closeMobileMenu}
                className="w-full text-left pb-2 text-sm font-medium text-primary"
                style={{ marginTop: "0.5rem" }}
              >
                Register
              </Button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}