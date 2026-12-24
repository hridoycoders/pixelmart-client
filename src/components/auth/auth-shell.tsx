import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { siteConfig } from "@/lib/site";

const HIGHLIGHTS = [
  "Secure BDT checkout through SSLCOMMERZ",
  "Private, instant downloads with signed links",
  "Admin-reviewed creators and moderated reviews",
];

/**
 * Two-column authentication layout: brand story on large screens and a
 * focused form card on all sizes. Root layout already provides <main>.
 */
export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="container-page py-8 sm:py-12 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-lift lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-violet-600 via-primary to-fuchsia-600 p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 15%, rgba(255,255,255,0.55), transparent 42%), radial-gradient(circle at 85% 85%, rgba(200,241,105,0.55), transparent 45%)",
            }}
            aria-hidden="true"
          />
          <div className="relative space-y-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              aria-label="PixelMart home"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur">
                <Layers className="size-5" aria-hidden="true" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight">{siteConfig.name}</span>
            </Link>
            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] backdrop-blur">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Digital marketplace
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight">
                Digital products, built by independent creators.
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-white/85">
                Browse templates, plugins, design assets and more — pay in BDT and receive your files
                instantly.
              </p>
            </div>
          </div>

          <ul className="relative mt-10 space-y-3 text-sm text-white/90">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#c8f169]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#c8f169]" aria-hidden="true" />
              <span>PixelMart never stores card numbers, CVV or banking credentials.</span>
            </li>
          </ul>
        </aside>

        {/* Form panel */}
        <section className="p-6 sm:p-8 lg:p-10">
          <div className="mb-6 space-y-2">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>

          {children}

          {footer ? (
            <div className="mt-6 border-t border-border/70 pt-5 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
