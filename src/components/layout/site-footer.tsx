import Link from "next/link";
import { Layers } from "lucide-react";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/80 bg-card/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md text-base font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
              <Layers className="size-4" aria-hidden="true" />
            </span>
            {siteConfig.name}
          </Link>
          <p className="max-w-md text-sm text-muted-foreground">
            Phase 1 infrastructure foundation. Marketplace features, payments, and digital delivery
            are planned for later phases and are not enabled yet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <a
            href={siteConfig.repositories.client}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            Client repository
          </a>
          <a
            href={siteConfig.repositories.server}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            Server repository
          </a>
          <a
            href={siteConfig.repositories.docs}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            Architecture docs
          </a>
        </div>
      </div>
      <div className="border-t border-border/70">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          © {year} {siteConfig.name}. {siteConfig.tagline}.
        </p>
      </div>
    </footer>
  );
}
