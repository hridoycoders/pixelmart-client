"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/orders/order-status-badges";
import { useRequireRole } from "@/components/providers/auth-provider";
import {
  ApiError,
  apiRequest,
  formatBdt,
  type OrderDetail,
  type OrderSummary,
} from "@/lib/api";
import { Loader2, RefreshCw } from "lucide-react";

interface ProductCardModel {
  id: string;
  name: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string;
  seller?: string;
}

interface RawProduct {
  _id: string;
  title: string;
  thumbnail?: string;
  price: number;
  discountPrice?: number | null;
  seller?: string;
  category?: string | { name?: string };
}

type LoadState = "loading" | "ready" | "unauthorized" | "error";

interface MyReviewRow {
  id: string;
  productId: string;
  productTitle: string | null;
  rating: number;
  content?: string;
  moderationStatus: "pending" | "approved" | "rejected";
  createdAt: string;
}

function MyReviews() {
  const [reviews, setReviews] = useState<MyReviewRow[]>([]);
  const [state, setState] = useState<LoadState>("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { reviews: MyReviewRow[] } }>("/api/buyer/reviews?limit=10");
        if (cancelled) return;
        setReviews(payload.data.reviews);
        setState("ready");
      } catch (err) {
        if (cancelled) return;
        setState(err instanceof ApiError && err.isUnauthorized ? "unauthorized" : "error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="my-reviews-heading" className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-3">
      <h2 id="my-reviews-heading" className="text-lg font-semibold text-foreground">My reviews</h2>

      {state === "loading" && <p className="text-sm text-muted-foreground">Loading your reviews…</p>}
      {state === "unauthorized" && <p className="text-sm text-muted-foreground">Sign in to see your reviews.</p>}
      {state === "error" && <p className="text-sm text-destructive">Could not load your reviews.</p>}
      {state === "ready" && reviews.length === 0 && <p className="text-sm text-muted-foreground">You have not written any reviews yet.</p>}

      {state === "ready" && reviews.length > 0 && (
        <ul className="divide-y divide-border/70">
          {reviews.map((review) => (
            <li key={review.id} className="py-2.5 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/products/${review.productId}`} className="min-w-0 truncate text-sm font-medium text-foreground hover:text-primary">
                  {review.productTitle ?? review.productId}
                </Link>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {review.rating}/5 · {new Date(review.createdAt).toLocaleDateString()}
                  <span className="status-badge">{review.moderationStatus}</span>
                </span>
              </div>
              {review.content && <p className="truncate text-sm text-muted-foreground">{review.content}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function BuyerDashboard() {
  const { isPending: authPending, authorized } = useRequireRole(["buyer"]);
  const [products, setProducts] = useState<ProductCardModel[]>([]);

  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [ordersState, setOrdersState] = useState<LoadState>("loading");
  const [details, setDetails] = useState<OrderDetail | null>(null);
  const [detailsLoadingId, setDetailsLoadingId] = useState<string | null>(null);
  const [downloadingProductId, setDownloadingProductId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const payload = await apiRequest<{ data: { products: RawProduct[] } }>("/api/products");
        setProducts(
          (payload.data?.products ?? []).map((product) => ({
            id: product._id,
            name: product.title,
            category: typeof product.category === "string" ? product.category : product.category?.name ?? "Digital",
            price: product.price,
            discountPrice: product.discountPrice ?? null,
            imageUrl: product.thumbnail,
            seller: product.seller,
          }))
        );
      } catch {
        // Product browsing is non-critical on the dashboard; keep the page usable.
      }
    }
    void fetchProducts();
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const payload = await apiRequest<{ data: { orders: OrderSummary[] } }>("/api/buyer/orders");
      setOrders(payload.data.orders);
      setOrdersState("ready");
    } catch (err) {
      setOrdersState(err instanceof ApiError && err.isUnauthorized ? "unauthorized" : "error");
    }
  }, []);

  useEffect(() => {
    // Deferred so the state updates happen outside the effect body
    // (react-hooks/set-state-in-effect).
    const timer = setTimeout(() => void loadOrders(), 0);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const openDetails = async (orderId: string) => {
    if (detailsLoadingId) return; // duplicate-request protection
    if (details?.id === orderId) {
      setDetails(null);
      setDownloadError(null);
      return;
    }
    setDetailsLoadingId(orderId);
    try {
      const payload = await apiRequest<{ data: { order: OrderDetail } }>(`/api/buyer/orders/${orderId}`);
      setDetails(payload.data.order);
      setDownloadError(null);
    } catch {
      setDetails(null);
    } finally {
      setDetailsLoadingId(null);
    }
  };

  /**
   * Request an authorized, short-lived download link for a paid order item.
   * The signed URL is opened immediately and never stored.
   */
  const downloadItem = async (orderId: string, productId: string) => {
    if (downloadingProductId) return; // duplicate-request protection
    setDownloadingProductId(productId);
    setDownloadError(null);
    try {
      const payload = await apiRequest<{ data: { download: { downloadUrl: string } } }>(
        `/api/buyer/orders/${orderId}/items/${productId}/download`
      );
      const url = payload.data?.download?.downloadUrl;
      if (typeof url !== "string" || !url.startsWith("https://")) {
        throw new Error("The server returned an invalid download link.");
      }
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloadingProductId(null);
    }
  };

  return (
    (authPending || !authorized) ? null : (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8 px-0 sm:px-6 lg:px-8">
        <FadeIn>
          <h1 className="text-2xl font-bold text-foreground">My Dashboard</h1>
          <p className="text-muted-foreground">Your orders and purchased products</p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <section aria-labelledby="orders-heading" className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 id="orders-heading" className="text-lg font-semibold text-foreground">
                My orders
              </h2>
              <Button variant="outline" size="sm" onClick={() => { setOrdersState("loading"); void loadOrders(); }} disabled={ordersState === "loading"}>
                <RefreshCw className="size-3.5" aria-hidden="true" /> Refresh
              </Button>
            </div>

            {ordersState === "loading" && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading orders…
              </p>
            )}

            {ordersState === "unauthorized" && (
              <p className="text-sm text-muted-foreground">
                Your session has expired. <Link href="/login" className="text-primary underline">Sign in</Link> to see your orders.
              </p>
            )}

            {ordersState === "error" && <p className="text-sm text-destructive">Could not load your orders.</p>}

            {ordersState === "ready" && orders.length === 0 && (
              <p className="text-sm text-muted-foreground">No orders yet. <Link href="/explore" className="text-primary underline">Explore products</Link></p>
            )}

            {ordersState === "ready" && orders.length > 0 && (
              <ul className="divide-y divide-border/70">
                {orders.map((order) => (
                  <li key={order.id} className="py-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-mono text-xs text-muted-foreground">{order.id}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleString()} · {formatBdt(order.total)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <PaymentStatusBadge status={order.paymentStatus} />
                        <OrderStatusBadge status={order.orderStatus} />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => void openDetails(order.id)} disabled={detailsLoadingId === order.id}>
                        {detailsLoadingId === order.id ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
                        {details?.id === order.id ? "Hide details" : "View details"}
                      </Button>
                      {order.paymentStatus !== "completed" && (
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/payment/success?orderId=${order.id}`}>Check payment status</Link>
                        </Button>
                      )}
                    </div>

                    {details?.id === order.id && (
                      <div className="rounded-lg border border-border bg-background p-3 text-sm space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <PaymentStatusBadge status={details.paymentStatus} />
                          <OrderStatusBadge status={details.orderStatus} />
                        </div>
                        <ul className="space-y-1">
                          {details.items.map((item, index) => (
                            <li key={`${item.productId}-${index}`} className="flex items-center justify-between gap-2">
                              <span className="min-w-0 truncate text-muted-foreground">
                                {item.productTitle !== "Unknown" ? item.productTitle : item.productId} × {item.quantity}
                              </span>
                              <span className="flex items-center gap-2">
                                <span className="whitespace-nowrap font-medium text-foreground">{formatBdt(item.lineSubtotal)}</span>
                                {details.paymentStatus === "completed" ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => void downloadItem(details.id, item.productId)}
                                    disabled={downloadingProductId === item.productId}
                                  >
                                    {downloadingProductId === item.productId ? (
                                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                                    ) : null}
                                    Download
                                  </Button>
                                ) : (
                                  <span className="whitespace-nowrap text-xs text-muted-foreground">After payment</span>
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {downloadError && <p className="text-xs text-destructive">{downloadError}</p>}
                        <div className="flex items-center justify-between border-t border-border/70 pt-2 text-xs text-muted-foreground">
                          <span>Subtotal: {formatBdt(details.subtotal)}</span>
                          <span>Platform fee (from seller proceeds): {formatBdt(details.platformCommission)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">You paid: <span className="font-medium text-foreground">{formatBdt(details.total)}</span></p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </FadeIn>

        <FadeIn delay={0.2}>
          <MyReviews />
        </FadeIn>

        <FadeIn delay={0.2}>
          <section aria-labelledby="products-heading" className="space-y-3">
            <p id="products-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Browse products
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </FadeIn>
      </div>
    </main>
    )
  );
}
