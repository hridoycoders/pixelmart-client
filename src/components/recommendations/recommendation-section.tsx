"use client";

// AI-powered product recommendations section.
// Calls the real backend recommendation API and renders verified products.
// Never renders AI-provided prices/statuses - product data comes from the server.

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError, apiRequest, formatBdt } from "@/lib/api";
import { apiBaseUrl } from "@/lib/site";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles } from "lucide-react";

interface RecommendedProduct {
  id: string;
  title: string;
  shortDescription?: string;
  price: number;
  discountPrice?: number | null;
  thumbnail?: string;
  category?: string | null;
  reason?: string;
}

type State = "loading" | "ready" | "empty" | "unavailable" | "error";

const PLACEHOLDER = "/placeholder-thumbnail.svg";

export function RecommendationSection({ title, endpoint }: { title: string; endpoint: string }) {
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // credentials are included so a buyer session can personalize results.
        const payload = await apiRequest<{ data: { recommendations: RecommendedProduct[] } }>(endpoint);
        if (cancelled) return;
        const items = payload.data?.recommendations ?? [];
        setProducts(items);
        setState(items.length > 0 ? "ready" : "empty");
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 503) {
          // AI provider not configured - distinguish from generic failure.
          setState("unavailable");
        } else {
          setError(err instanceof Error ? err.message : "Could not load recommendations");
          setState("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  return (
    <section aria-label={title} className="space-y-4">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Sparkles className="size-4" aria-hidden="true" />
        </span>
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h2>
      </div>

      {state === "loading" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-border bg-card">
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-2.5 p-4">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-5 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {state === "unavailable" ? (
        <Alert tone="info" title="AI recommendations are currently unavailable">
          Browse the{" "}
          <Link href="/explore" className="font-semibold underline underline-offset-4">
            explore page
          </Link>{" "}
          to discover products instead.
        </Alert>
      ) : null}

      {state === "error" ? <Alert tone="error">{error}</Alert> : null}

      {state === "empty" ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-8 text-sm text-muted-foreground">
          No recommendations available yet.
        </div>
      ) : null}

      {state === "ready" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const imageSrc = product.id
              ? `${apiBaseUrl}/api/products/${product.id}/image/thumbnail`
              : product.thumbnail || PLACEHOLDER;
            const hasDiscount =
              typeof product.discountPrice === "number" && product.discountPrice < product.price;
            const finalPrice = hasDiscount ? (product.discountPrice as number) : product.price;

            return (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- redirected signed remote image with placeholder fallback */}
                  <img
                    src={imageSrc}
                    alt={product.title}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    loading="lazy"
                    onError={(event) => {
                      if (!event.currentTarget.src.endsWith(PLACEHOLDER)) {
                        event.currentTarget.src = PLACEHOLDER;
                      }
                    }}
                  />
                  {product.reason ? (
                    <span className="absolute left-3 top-3 inline-flex max-w-[85%] items-center gap-1 rounded-full bg-background/85 px-2.5 py-1 text-[11px] font-medium text-primary shadow-xs backdrop-blur">
                      <Sparkles className="size-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{product.reason}</span>
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  {product.category ? (
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {product.category}
                    </p>
                  ) : null}
                  <h3 className="line-clamp-2 font-display text-[0.98rem] font-semibold leading-snug tracking-tight text-card-foreground transition-colors group-hover:text-primary">
                    {product.title}
                  </h3>
                  <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
                    <span className="font-display text-base font-bold text-primary">
                      {formatBdt(finalPrice)}
                    </span>
                    {hasDiscount ? (
                      <span className="text-xs text-muted-foreground line-through">
                        {formatBdt(product.price)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
