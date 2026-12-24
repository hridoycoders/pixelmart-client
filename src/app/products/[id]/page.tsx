"use client";

// Public product details page.
// Guests can browse; only signed-in buyers can add to cart or buy now.
// Signed image URLs come from the API on mount and are never persisted.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Download,
  FileText,
  ImageOff,
  PackageX,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Store,
  Tag,
  Zap,
} from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { PageContainer } from "@/components/layout/page-shell";
import { RecommendationSection } from "@/components/recommendations/recommendation-section";
import { ProductReviews } from "@/components/reviews/product-reviews";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { ApiError, apiRequest, formatBdt } from "@/lib/api";
import { formatFileSize } from "@/lib/format";
import { dashboardPathForRole } from "@/lib/navigation";

interface Product {
  id: string;
  title: string;
  shortDescription?: string;
  description?: string;
  price: number;
  discountPrice?: number | null;
  category?: string | null;
  tags?: string[];
  thumbnail?: string;
  fileType?: string;
  fileSize?: number;
  createdAt?: string;
}

interface ProductImageData {
  thumbnail: { url: string; expiresAt: string } | null;
  previews: Array<{ index: number; url: string; expiresAt: string }>;
  placeholder: string;
}

interface CategoryOption {
  id: string;
  name: string;
  slug?: string;
}

const PLACEHOLDER = "/placeholder-thumbnail.svg";

/**
 * Secure image gallery: signed URLs are fetched from the API on mount and
 * never persisted. Expired/broken images fall back to the placeholder.
 */
function ProductGallery({ productId, title }: { productId: string; title: string }) {
  const [images, setImages] = useState<ProductImageData | null>(null);
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { images: ProductImageData } }>(
          `/api/products/${productId}/images`
        );
        if (!cancelled) setImages(payload.data.images);
      } catch {
        if (!cancelled) setImages(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const placeholder = images?.placeholder ?? PLACEHOLDER;
  const thumbnailUrl = images?.thumbnail?.url ?? null;
  const previews = images?.previews ?? [];

  const tiles: Array<{ key: string; url: string; label: string }> = [];
  if (thumbnailUrl) {
    tiles.push({ key: "thumbnail", url: thumbnailUrl, label: "Main product image" });
  }
  for (const preview of previews) {
    tiles.push({
      key: `preview-${preview.index}`,
      url: preview.url,
      label: `Preview ${preview.index + 1}`,
    });
  }

  const mainUrl = selectedUrl ?? tiles[0]?.url ?? placeholder;
  const usingPlaceholder = mainUrl === placeholder;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- signed remote image with placeholder fallback */}
        <img
          src={mainUrl}
          alt={usingPlaceholder ? `${title} placeholder image` : title}
          className="size-full object-cover"
          onError={(event) => {
            if (!event.currentTarget.src.endsWith(PLACEHOLDER)) {
              event.currentTarget.src = PLACEHOLDER;
            }
            setSelectedUrl(PLACEHOLDER);
          }}
        />
        {!images && (
          <span className="pointer-events-none absolute inset-0 skeleton rounded-none" aria-hidden="true" />
        )}
      </div>

      {tiles.length > 1 && (
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-6" role="group" aria-label="Product image gallery">
          {tiles.map((tile) => {
            const active = mainUrl === tile.url;
            return (
              <button
                key={tile.key}
                type="button"
                onClick={() => setSelectedUrl(tile.url)}
                aria-label={`Show ${tile.label}`}
                aria-pressed={active}
                className={
                  "relative aspect-square overflow-hidden rounded-xl border-2 bg-muted transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
                  (active
                    ? "border-primary shadow-sm"
                    : "border-transparent opacity-80 hover:border-primary/40 hover:opacity-100")
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- signed remote image preview */}
                <img
                  src={tile.url}
                  alt={tile.label}
                  className="size-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.opacity = "0";
                  }}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProductDetailsSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading product">
      <Skeleton className="h-4 w-56" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="space-y-3">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="size-16 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const productId = typeof params?.id === "string" ? params.id : "";
  const router = useRouter();
  const { user, isPending } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [categoryName, setCategoryName] = useState<string | null>(null);

  const [busyAction, setBusyAction] = useState<"cart" | "buy" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!productId) {
        setLoading(false);
        setNotFound(true);
        return;
      }
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const payload = await apiRequest<{ data: { product: Product } }>(`/api/products/${productId}`);
        if (cancelled) return;
        setProduct(payload.data?.product ?? null);
        if (!payload.data?.product) setNotFound(true);
      } catch (err) {
        if (cancelled) return;
        setProduct(null);
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setNotFound(true);
        } else {
          setError(err instanceof Error ? err.message : "Could not load this product");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId, reloadKey]);

  // Best-effort category name lookup (the product only carries its category ID).
  useEffect(() => {
    if (!product?.category) return;
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { categories: CategoryOption[] } }>("/api/categories");
        if (cancelled) return;
        const match = (payload.data?.categories ?? []).find((entry) => entry.id === product.category);
        if (match) setCategoryName(match.name);
      } catch {
        if (!cancelled) setCategoryName(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [product?.category]);

  const addToCart = useCallback(
    async (mode: "cart" | "buy") => {
      if (!product) return;
      if (busyAction) return; // duplicate-request protection

      if (isPending) return;
      if (!user) {
        router.push(`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`);
        return;
      }
      if ((user.role ?? "buyer") !== "buyer") return;

      setBusyAction(mode);
      setActionError(null);
      setActionMessage(null);
      try {
        await apiRequest("/api/buyer/cart", {
          method: "POST",
          body: { productId: product.id, quantity: 1 },
        });
        if (mode === "buy") {
          router.push("/checkout");
          return;
        }
        setActionMessage("Added to your cart.");
      } catch (err) {
        if (err instanceof ApiError && err.isUnauthorized) {
          router.push(`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`);
          return;
        }
        setActionError(err instanceof Error ? err.message : "Could not add this product to your cart");
      } finally {
        setBusyAction(null);
      }
    },
    [product, busyAction, isPending, user, router]
  );

  if (loading) {
    return (
      <PageContainer>
        <ProductDetailsSkeleton />
      </PageContainer>
    );
  }

  if (notFound) {
    return (
      <PageContainer>
        <EmptyState
          icon={PackageX}
          title="Product not found"
          description="This product does not exist, was removed, or is no longer available in the marketplace."
          action={
            <>
              <Button asChild variant="outline">
                <Link href="/explore">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Explore products
                </Link>
              </Button>
              <Button asChild>
                <Link href="/">Back to home</Link>
              </Button>
            </>
          }
        />
      </PageContainer>
    );
  }

  if (error || !product) {
    return (
      <PageContainer>
        <Alert
          tone="error"
          title="Could not load this product"
          action={
            <Button variant="outline" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Retry
            </Button>
          }
        >
          {error ?? "Something went wrong while loading the product."}
        </Alert>
      </PageContainer>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === "number" && product.discountPrice < product.price;
  const finalPrice = hasDiscount ? (product.discountPrice as number) : product.price;
  const percentOff =
    hasDiscount && product.price > 0
      ? Math.round(((product.price - (product.discountPrice as number)) / product.price) * 100)
      : 0;
  const isBuyer = (user?.role ?? "buyer") === "buyer";
  const displayCategory = categoryName ?? "Digital product";
  const tags = (product.tags ?? []).filter(Boolean);

  return (
    <PageContainer className="space-y-10 sm:space-y-12">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <Link href="/explore" className="transition-colors hover:text-primary">
          Explore
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="max-w-[16rem] truncate font-medium text-foreground sm:max-w-md">
          {product.title}
        </span>
      </nav>

      <FadeIn>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          <ProductGallery productId={productId} title={product.title} />

          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{displayCategory}</Badge>
                {product.fileType ? (
                  <Badge variant="outline">{product.fileType.toUpperCase()}</Badge>
                ) : null}
                {hasDiscount && percentOff > 0 ? (
                  <Badge variant="accent">Save {percentOff}%</Badge>
                ) : null}
              </div>
              <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                {product.title}
              </h1>
              {product.shortDescription ? (
                <p className="text-base leading-relaxed text-muted-foreground">
                  {product.shortDescription}
                </p>
              ) : null}
            </div>

            <div className="surface space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Price</p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-display text-3xl font-bold text-primary">
                      {formatBdt(finalPrice)}
                    </span>
                    {hasDiscount ? (
                      <span className="text-base text-muted-foreground line-through">
                        {formatBdt(product.price)}
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  One-time payment in BDT · Verified by the server at checkout
                </p>
              </div>

              {!isPending && !user ? (
                <div className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button size="lg" onClick={() => void addToCart("buy")}>
                      <Zap className="size-4" aria-hidden="true" />
                      Buy now
                    </Button>
                    <Button size="lg" variant="outline" onClick={() => void addToCart("cart")}>
                      <ShoppingCart className="size-4" aria-hidden="true" />
                      Add to cart
                    </Button>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Guests can browse freely.{" "}
                    <Link
                      href={`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`}
                      className="font-semibold text-primary underline underline-offset-4"
                    >
                      Sign in
                    </Link>{" "}
                    as a buyer to purchase this product.
                  </p>
                </div>
              ) : null}

              {!isPending && user && isBuyer ? (
                <div className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button size="lg" onClick={() => void addToCart("buy")} disabled={busyAction !== null}>
                      {busyAction === "buy" ? (
                        <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Zap className="size-4" aria-hidden="true" />
                      )}
                      Buy now
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={() => void addToCart("cart")}
                      disabled={busyAction !== null}
                    >
                      {busyAction === "cart" ? (
                        <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ShoppingCart className="size-4" aria-hidden="true" />
                      )}
                      Add to cart
                    </Button>
                  </div>
                  {actionError ? <Alert tone="error">{actionError}</Alert> : null}
                  {actionMessage ? (
                    <Alert
                      tone="success"
                      title={actionMessage}
                      action={
                        <Button asChild size="sm" variant="outline">
                          <Link href="/cart">View cart</Link>
                        </Button>
                      }
                    >
                      Review your cart and continue to secure checkout whenever you are ready.
                    </Alert>
                  ) : null}
                </div>
              ) : null}

              {!isPending && user && !isBuyer ? (
                <Alert
                  tone="info"
                  title="Purchases are available to buyer accounts"
                  action={
                    <Button asChild size="sm" variant="outline">
                      <Link href={dashboardPathForRole(user.role)}>Open dashboard</Link>
                    </Button>
                  }
                >
                  You are signed in with a {user.role} account, so cart and checkout are disabled for this
                  session.
                </Alert>
              ) : null}

              {isPending ? <Skeleton className="h-11 w-full" /> : null}
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              {product.fileType ? (
                <div className="rounded-xl border border-border bg-card p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FileText className="size-3.5" aria-hidden="true" />
                    File type
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {product.fileType.toUpperCase()}
                  </dd>
                </div>
              ) : null}
              {typeof product.fileSize === "number" ? (
                <div className="rounded-xl border border-border bg-card p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Download className="size-3.5" aria-hidden="true" />
                    File size
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {formatFileSize(product.fileSize)}
                  </dd>
                </div>
              ) : null}
              <div className="rounded-xl border border-border bg-card p-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Store className="size-3.5" aria-hidden="true" />
                  Creator
                </dt>
                <dd className="mt-1 font-semibold text-foreground">Independent creator</dd>
              </div>
            </dl>
          </div>
        </div>
      </FadeIn>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="description-heading" className="surface p-5 sm:p-6">
          <h2 id="description-heading" className="font-display text-xl font-bold tracking-tight text-foreground">
            About this product
          </h2>
          {product.description ? (
            <div className="prose-static mt-4">
              {product.description.split(/\n{2,}/).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              The creator has not added a longer description for this product yet.
            </p>
          )}

          {tags.length > 0 ? (
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border/70 pt-5">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Tag className="size-3.5" aria-hidden="true" />
                Tags
              </span>
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}
        </section>

        <aside className="surface h-fit space-y-4 p-5 sm:p-6" aria-label="Purchase guarantees">
          <h2 className="font-display text-base font-semibold text-foreground">Every purchase includes</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Secure BDT checkout on the SSLCOMMERZ hosted payment page.</span>
            </li>
            <li className="flex gap-2.5">
              <Download className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Private download link delivered after server-side payment verification.</span>
            </li>
            <li className="flex gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Order history and re-downloads from your buyer dashboard.</span>
            </li>
            <li className="flex gap-2.5">
              <ImageOff className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Verified-buyer reviews moderated by PixelMart admins.</span>
            </li>
          </ul>
        </aside>
      </div>

      <FadeIn>
        <ProductReviews productId={productId} />
      </FadeIn>

      <FadeIn>
        <RecommendationSection
          title="Related products"
          endpoint={`/api/products/${productId}/recommendations?limit=4`}
        />
      </FadeIn>
    </PageContainer>
  );
}
