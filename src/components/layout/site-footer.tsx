import Link from "next/link";
import { Layers } from "lucide-react";
import { siteConfig } from "@/lib/site";

const footerColumns = [
  { title: "Marketplace", links: siteConfig.footer.marketplace },
  { title: "Company", links: siteConfig.footer.company },
  { title: "Legal", links: siteConfig.footer.legal },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card/60">
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            aria-label="PixelMart home"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-primary to-fuchsia-500 text-primary-foreground shadow-sm shadow-primary/30">
              <Layers className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              {siteConfig.name}
            </span>
          </Link>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            {siteConfig.description}
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={siteConfig.repositories.client}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
            >
              <Layers className="size-3.5" aria-hidden="true" />
              Client repository
            </a>
            <a
              href={siteConfig.repositories.server}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
            >
              <Layers className="size-3.5" aria-hidden="true" />
              Server repository
            </a>
            <a
              href={siteConfig.repositories.docs}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
            >
              Architecture docs
            </a>
          </div>
        </div>

        {footerColumns.map((column) => (
          <div key={column.title} className="space-y-3 lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              {column.title}
            </h2>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border/70">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <p>{siteConfig.tagline} · Prices in BDT · Secure checkout with SSLCOMMERZ</p>
        </div>
      </div>
    </footer>
  );
}
