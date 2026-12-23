"use client";

// AI-powered product recommendations section.
// Calls the real backend recommendation API and renders verified products.
// Never renders AI-provided prices/statuses - product data comes from the server.

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError, apiRequest, formatBdt } from "@/lib/api";
import { Loader2, Sparkles } from "lucide-react";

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
    <section aria-label={title} className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-muted-foreground">
        <Sparkles className="size-4 text-primary" aria-hidden="true" /> {title}
      </h2>

      {state === "loading" && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Finding products for you…
        </p>
      )}

      {state === "unavailable" && (
        <p className="text-sm text-muted-foreground">
          AI recommendations are currently unavailable. Browse the{" "}
          <Link href="/explore" className="text-primary underline">
            explore page
          </Link>{" "}
          instead.
        </p>
      )}

      {state === "error" && <p className="text-sm text-destructive">{error}</p>}

      {state === "empty" && <p className="text-sm text-muted-foreground">No recommendations available yet.</p>}

      {state === "ready" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="group flex flex-col rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-sm"
            >
              {product.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element -- thumbnail paths are served as static assets
                <img src={product.thumbnail} alt="" className="mb-2 h-28 w-full rounded-lg object-cover" loading="lazy" />
              ) : null}
              <p className="truncate font-medium text-foreground group-hover:text-primary">{product.title}</p>
              {product.category ? <p className="text-xs text-muted-foreground">{product.category}</p> : null}
              <p className="mt-1 text-sm font-semibold text-primary">{formatBdt(product.price)}</p>
              {product.reason ? <p className="mt-1 line-clamp-2 text-xs italic text-muted-foreground">&ldquo;{product.reason}&rdquo;</p> : null}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
