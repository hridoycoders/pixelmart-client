import {
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  Download,
  Layers,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";
import { ApiStatus } from "@/components/infrastructure/api-status";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

const capabilities = [
  {
    icon: Store,
    title: "Multi-vendor catalog",
    phase: "Planned · Phase 2",
    description:
      "Seller onboarding and product listings with moderation, search, filters, categories, and reviews built on MongoDB.",
  },
  {
    icon: CreditCard,
    title: "One-page Checkout",
    phase: "Planned · Phase 4",
    description:
      "Cart review, server-derived order summary, and SSLCOMMERZ Hosted Payment Page initiation in a single checkout experience (BDT, sandbox first).",
  },
  {
    icon: Sparkles,
    title: "AI recommendations",
    phase: "Planned · Phase 5",
    description:
      "OpenAI-powered product recommendations requested only from the Express backend, with the API key and model kept server-side.",
  },
  {
    icon: Download,
    title: "Private digital delivery",
    phase: "Planned · Phase 3+",
    description:
      "Paid files stay in a private AWS S3 bucket and are served through short-lived presigned URLs only after verified purchase and ownership checks.",
  },
] as const;

const foundationStatus = [
  { label: "Client shell", detail: "Next.js App Router + TypeScript", state: "ready" },
  { label: "Styling & UI", detail: "Tailwind CSS + shadcn/ui", state: "ready" },
  { label: "Motion", detail: "Framer Motion · reduced-motion aware", state: "ready" },
  { label: "API foundation", detail: "Express 5 + /api/health", state: "ready" },
  { label: "Auth foundation", detail: "Better Auth + MongoDB adapter", state: "ready" },
  { label: "Marketplace features", detail: "Catalog, checkout, payments, AI", state: "planned" },
] as const;

const clientFoundations = [
  "Next.js App Router with TypeScript strict mode",
  "Tailwind CSS v4 with shadcn/ui and design tokens",
  "Responsive shell: reusable header, footer, and providers",
  "Framer Motion with reduced-motion support",
  "Root placeholder page and client .env.example",
] as const;

const serverFoundations = [
  "Express 5 with JavaScript ES Modules",
  "Mongoose / MongoDB configuration with truthful health reporting",
  "Centralized error handling and 404 responses",
  "CORS restricted to the configured client origin",
  "JSON parsing, cookie parsing, and security headers",
  "Better Auth foundation with official MongoDB adapter",
] as const;

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_15%_10%,rgba(99,102,241,0.16),transparent_60%),radial-gradient(50%_50%_at_85%_20%,rgba(139,92,246,0.14),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(99,102,241,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.06)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-28">
          <FadeIn className="space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Phase 1 · Infrastructure foundation
            </span>

            <div className="space-y-5">
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                The foundation for a modern{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  digital marketplace
                </span>
                .
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {siteConfig.name} is being built as a multi-vendor marketplace for digital products.
                Phase 1 establishes the client and server infrastructure; marketplace features arrive
                in the next phases.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-11 px-5 text-sm">
                <a href="#phase-1">
                  Explore the foundation
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-11 px-5 text-sm">
                <a href={siteConfig.repositories.docs} target="_blank" rel="noreferrer">
                  Read the architecture docs
                </a>
              </Button>
            </div>

            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              Phase 1 only — authentication UI, product catalog, checkout, payments, AI, and file
              delivery are not enabled yet.
            </p>
          </FadeIn>

          <FadeIn delay={0.15}>
            <div className="rounded-2xl border border-border/80 bg-card/90 p-6 shadow-xl shadow-indigo-950/5 backdrop-blur sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Build status
                  </p>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">Foundation checklist</h2>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Layers className="size-5" aria-hidden="true" />
                </span>
              </div>

              <ul className="mt-4 divide-y divide-border/60">
                {foundationStatus.map((item) => {
                  const isReady = item.state === "ready";
                  return (
                    <li key={item.label} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="truncate text-xs text-muted-foreground">{item.detail}</p>
                      </div>
                      <span
                        className={
                          isReady
                            ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                            : "inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400"
                        }
                      >
                        {isReady ? (
                          <Check className="size-3" aria-hidden="true" />
                        ) : (
                          <Clock className="size-3" aria-hidden="true" />
                        )}
                        {isReady ? "In place" : "Planned"}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <ApiStatus />
            </div>
          </FadeIn>
        </div>
      </section>

      <section id="overview" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Overview</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              A clean start for a full marketplace
            </h2>
            <p className="text-muted-foreground">
              The architecture is defined in the central documentation and implemented in phases.
              Phase 1 focuses on maintainable project structure, shared tooling, and a secure API
              foundation — without rushing into business features.
            </p>
          </FadeIn>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Modular client shell",
                body: "App Router with TypeScript, reusable layout and provider foundations, shared design tokens, and a responsive page structure ready for future features.",
              },
              {
                title: "Focused API foundation",
                body: "Express 5 with ES Modules, centralized error and 404 handling, CORS for the client origin, cookie and JSON parsing, and a truthful health check.",
              },
              {
                title: "Security-first architecture",
                body: "Better Auth database-backed sessions with server-controlled roles, server-verified payments, backend-only AI calls, and private file storage are planned into the design.",
              },
            ].map((item, index) => (
              <FadeIn key={item.title} delay={index * 0.08}>
                <article className="h-full rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
                  <div className="mb-4 h-1 w-10 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" />
                  <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section id="capabilities" className="scroll-mt-20 border-y border-border/70 bg-card/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Roadmap</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Capabilities planned for later phases
            </h2>
            <p className="text-muted-foreground">
              These are the finalized product goals from the architecture documentation. They are
              intentionally not implemented in Phase 1.
            </p>
          </FadeIn>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <FadeIn key={capability.title} delay={index * 0.07}>
                  <article className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                        Planned
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold tracking-tight">{capability.title}</h3>
                    <p className="mt-1 text-xs font-medium text-primary">{capability.phase}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {capability.description}
                    </p>
                  </article>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      <section id="phase-1" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Phase 1</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              What is in place today
            </h2>
            <p className="text-muted-foreground">
              Both repositories contain a minimal Phase 1 foundation. The card above checks
              client-to-API connectivity live; database-backed authentication still requires a
              configured MongoDB test database and end-to-end verification before Phase 2 feature
              work. The server exposes only an infrastructure health check at{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
                /api/health
              </code>
              .
            </p>
          </FadeIn>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <FadeIn>
              <article className="h-full rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
                    <Layers className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">Client repository</h3>
                    <p className="text-xs text-muted-foreground">Next.js · TypeScript · Tailwind CSS</p>
                  </div>
                </div>
                <ul className="mt-5 space-y-3">
                  {clientFoundations.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </FadeIn>

            <FadeIn delay={0.1}>
              <article className="h-full rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">Server repository</h3>
                    <p className="text-xs text-muted-foreground">Express 5 · MongoDB · Better Auth</p>
                  </div>
                </div>
                <ul className="mt-5 space-y-3">
                  {serverFoundations.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </FadeIn>
          </div>

          <FadeIn className="mt-8">
            <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-5 sm:p-6">
              <p className="text-sm font-medium">Not part of Phase 1</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Authentication UI and full RBAC, seller applications, product listings, cart and
                one-page checkout, SSLCOMMERZ payments, OpenAI recommendations, and AWS S3 file
                uploads or downloads are deferred to later phases.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="border-t border-border/70 bg-gradient-to-br from-indigo-600 to-violet-600 py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Next: Phase 2 — after database and authentication verification
            </h2>
            <p className="text-sm leading-relaxed text-indigo-100 sm:text-base">
              Once Phase 1.5 verifies a real MongoDB connection and Better Auth flows, Phase 2 will
              add the schemas, authentication flows, and role-based access control. Follow the
              centralized architecture documentation for the complete plan.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            variant="secondary"
            className="h-11 shrink-0 bg-white px-5 text-sm text-indigo-700 hover:bg-indigo-50"
          >
            <a href={siteConfig.repositories.docs} target="_blank" rel="noreferrer">
              View the roadmap
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>
    </>
  );
}
