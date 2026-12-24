"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatBdt } from "@/lib/api";
import { apiBaseUrl } from "@/lib/site";
import { RatingStars } from "@/components/ui/rating";

export interface ProductCardModel {
  id: string;
  name: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string;
  seller?: string | null;
  rating?: number;
  totalSales?: number;
}

const PLACEHOLDER = "/placeholder-thumbnail.svg";

function ProductCard({ product }: { product: ProductCardModel }) {
  // Images are served through the API proxy, which redirects to a short-lived
  // presigned URL for private objects (no keys or credentials in the browser).
  const imageSrc = product.id
    ? `${apiBaseUrl}/api/products/${product.id}/image/thumbnail`
    : product.imageUrl || PLACEHOLDER;

  const hasDiscount =
    typeof product.discountPrice === "number" && product.discountPrice < product.price;
  const finalPrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const percentOff =
    hasDiscount && product.price > 0
      ? Math.round(((product.price - (product.discountPrice as number)) / product.price) * 100)
      : 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift">
      <Link
        href={`/products/${product.id}`}
        className="flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- redirected signed remote image with placeholder fallback */}
          <img
            src={imageSrc}
            alt={product.name}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            loading="lazy"
            onError={(event) => {
              // Missing or expired image: show the placeholder instead of a broken icon.
              if (!event.currentTarget.src.endsWith(PLACEHOLDER)) {
                event.currentTarget.src = PLACEHOLDER;
              }
            }}
          />
          <div className="absolute left-3 top-3 flex max-w-[65%] items-center">
            <span className="truncate rounded-full border border-white/20 bg-background/85 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur">
              {product.category || "Digital"}
            </span>
          </div>
          {hasDiscount && percentOff > 0 ? (
            <span className="absolute right-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground shadow-sm">
              -{percentOff}%
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="line-clamp-2 font-display text-[0.98rem] font-semibold leading-snug tracking-tight text-card-foreground transition-colors group-hover:text-primary">
            {product.name}
          </h3>

          {typeof product.rating === "number" && product.rating > 0 ? (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <RatingStars value={product.rating} />
              <span className="font-medium text-foreground">{product.rating.toFixed(1)}</span>
            </div>
          ) : null}

          <div className="mt-auto flex items-end justify-between gap-2 pt-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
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
            <span
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              aria-hidden="true"
            >
              <ArrowUpRight className="size-4" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default ProductCard;
