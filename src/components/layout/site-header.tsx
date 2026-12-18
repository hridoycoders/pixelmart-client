import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          aria-label="PixelMart home"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm shadow-indigo-500/30">
            <Layers className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{siteConfig.name}</span>
          <span className="hidden rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary sm:inline">
            Phase 1
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {siteConfig.navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="hidden h-9 px-3 sm:inline-flex">
            <a href={siteConfig.repositories.docs} target="_blank" rel="noreferrer">
              Architecture docs
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </Button>
          <Button asChild size="sm" className="h-9 px-3 md:hidden">
            <Link href="/#overview">Overview</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
