"use client";

// Seller dashboard: real, database-backed sales and earnings.
// All figures come from the backend seller dashboard APIs, derived from
// persisted order allocations. Earnings are NOT a withdrawable balance.

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopNav } from "@/components/dashboard/top-nav";
import { Table, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/orders/order-status-badges";
import { useRequireRole } from "@/components/providers/auth-provider";
import { ApiError, apiRequest, formatBdt } from "@/lib/api";
import { ChevronLeft, ChevronRight, Loader2, RefreshCw } from "lucide-react";

type LoadState = "loading" | "ready" | "error" | "unauthorized";

interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface SaleRow {
  orderId: string;
  createdAt: string;
  paymentStatus: "pending" | "completed" | "failed" | "refunded";
  orderStatus: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  itemCount: number;
  units: number;
  sellerSubtotal: number;
  allocatedCommission: number;
  sellerNetEarning: number;
  items: Array<{ productId: string; title: string | null; quantity: number; lineSubtotal: number }>;
}

interface OverviewData {
  overview: {
    completedOrders: number;
    grossSales: number;
    platformCommission: number;
    netEarnings: number;
    totalProducts: number;
    approvedProducts: number;
    activeApprovedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    recentSales: SaleRow[];
  };
}

interface EarningsData {
  earnings: {
    completedOrders: number;
    grossSales: number;
    platformCommission: number;
    netEarnings: number;
    pendingOrders: number;
    pendingGrossSales: number;
    pendingNetEarnings: number;
    refundedOrders: number;
    failedOrders: number;
    monthly: Array<{ month: string; orders: number; grossSales: number; platformCommission: number; netEarnings: number }>;
    isWithdrawable: boolean;
  };
}

interface PerformanceRow {
  productId: string;
  title: string | null;
  approvalStatus: string | null;
  active: boolean | null;
  unitsSold: number;
  grossSales: number;
  ordersContaining: number;
}

interface PerformanceData {
  products: PerformanceRow[];
}

/**
 * Fetch a dashboard resource with loading / error / unauthorized states.
 * `path` changes (pagination, filters) trigger a refetch.
 */
function useDashboardResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: T; meta: Meta | null }>(path);
        if (cancelled) return;
        setData(payload.data);
        setMeta(payload.meta ?? null);
        setState("ready");
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.isUnauthorized) {
          setState("unauthorized");
        } else {
          setError(err instanceof Error ? err.message : "Request failed");
          setState("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [path, reloadKey]);

  const reload = () => {
    setState("loading");
    setError(null);
    setReloadKey((key) => key + 1);
  };

  return { data, meta, state, error, reload };
}

function StatCard({ label, value, hint, tone = "default" }: { label: string; value: string | number; hint?: string; tone?: "default" | "primary" | "positive" | "muted" }) {
  const toneClass =
    tone === "primary" ? "text-primary" : tone === "positive" ? "text-emerald-600 dark:text-emerald-400" : tone === "muted" ? "text-muted-foreground" : "text-foreground";
  return (
    <div className="bg-card border border-border rounded-xl p-4 transition-shadow hover:shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">{label}</p>
      <p className={`text-2xl font-bold ${toneClass}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function StateMessage({ state, error, onRetry, empty }: { state: LoadState; error?: string | null; onRetry?: () => void; empty?: boolean }) {
  if (state === "loading") {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading…
      </p>
    );
  }
  if (state === "unauthorized") {
    return <p className="text-sm text-muted-foreground">Your session has expired. Please sign in again.</p>;
  }
  if (state === "error") {
    return (
      <div className="flex items-center gap-3 text-sm text-destructive">
        <span>{error ?? "Could not load data."}</span>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="size-3.5" aria-hidden="true" /> Retry
          </Button>
        )}
      </div>
    );
  }
  if (empty) {
    return <p className="text-sm text-muted-foreground">No data yet.</p>;
  }
  return null;
}

// ============================================================
// Overview + recent sales
// ============================================================

function SellerOverview() {
  const { data, state, error, reload } = useDashboardResource<OverviewData>("/api/seller/dashboard/overview");
  const overview = data?.overview;

  return (
    <section aria-labelledby="overview-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="overview-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Overview</h2>
        <span className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/seller/products">My products</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/dashboard/seller/products/new">Add product</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={reload} disabled={state === "loading"}>
            <RefreshCw className="size-3.5" aria-hidden="true" /> Refresh
          </Button>
        </span>
      </div>

      {state !== "ready" ? (
        <StateMessage state={state} error={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Gross sales" value={formatBdt(overview?.grossSales ?? 0)} tone="primary" hint="Paid orders only" />
            <StatCard label="Platform commission" value={formatBdt(overview?.platformCommission ?? 0)} hint="10% of paid sales" />
            <StatCard label="Net earnings" value={formatBdt(overview?.netEarnings ?? 0)} tone="positive" hint="Not a withdrawable balance" />
            <StatCard label="Completed sales" value={overview?.completedOrders ?? 0} hint="Paid orders containing your items" />
            <StatCard label="Products" value={overview?.totalProducts ?? 0} />
            <StatCard label="Approved / active" value={`${overview?.approvedProducts ?? 0} / ${overview?.activeApprovedProducts ?? 0}`} />
            <StatCard label="Pending approval" value={overview?.pendingProducts ?? 0} />
            <StatCard label="Rejected" value={overview?.rejectedProducts ?? 0} tone="muted" />
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-3 text-sm font-medium text-foreground">Recent sales</h3>
            {overview?.recentSales.length === 0 ? (
              <p className="text-sm text-muted-foreground">No completed sales yet.</p>
            ) : (
              <ul className="divide-y divide-border/70">
                {overview?.recentSales.map((sale) => (
                  <li key={sale.orderId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-muted-foreground">{sale.orderId}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(sale.createdAt).toLocaleString()} · {sale.units} item{sale.units === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <PaymentStatusBadge status={sale.paymentStatus} />
                      <span className="text-sm font-medium text-foreground">{formatBdt(sale.sellerNetEarning)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}

// ============================================================
// Sales history (paginated + status filter)
// ============================================================

const SALES_PAGE_SIZE = 5;

function SellerSalesHistory() {
  const [page, setPage] = useState(1);
  const [paymentStatus, setPaymentStatus] = useState("");
  const query = new URLSearchParams({ page: String(page), limit: String(SALES_PAGE_SIZE) });
  if (paymentStatus) query.set("paymentStatus", paymentStatus);
  const { data, meta, state, error, reload } = useDashboardResource<{ sales: SaleRow[] }>(
    `/api/seller/dashboard/sales?${query.toString()}`
  );

  return (
    <section aria-labelledby="sales-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="sales-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Sales history</h2>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          Payment status
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPage(1);
              setPaymentStatus(e.target.value);
            }}
            className="rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground"
            aria-label="Filter sales by payment status"
          >
            <option value="">All</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </label>
      </div>

      {state !== "ready" ? (
        <StateMessage state={state} error={error} onRetry={reload} />
      ) : (
        <>
          <Table>
            <TableHead>
              <tr>
                <TableCell>Order</TableCell>
                <TableCell className="text-center">Payment</TableCell>
                <TableCell className="text-center">Fulfillment</TableCell>
                <TableCell className="text-right">Units</TableCell>
                <TableCell className="text-right">Gross</TableCell>
                <TableCell className="text-right">Commission</TableCell>
                <TableCell className="text-right">Net</TableCell>
              </tr>
            </TableHead>
            <TableBody>
              {data?.sales.map((sale) => (
                <TableRow key={sale.orderId}>
                  <TableCell>
                    <span className="font-mono text-xs">{sale.orderId.slice(-8)}</span>
                    <span className="block text-xs text-muted-foreground">{new Date(sale.createdAt).toLocaleDateString()}</span>
                  </TableCell>
                  <TableCell className="text-center"><PaymentStatusBadge status={sale.paymentStatus} /></TableCell>
                  <TableCell className="text-center"><OrderStatusBadge status={sale.orderStatus} /></TableCell>
                  <TableCell className="text-right">{sale.units}</TableCell>
                  <TableCell className="text-right">{formatBdt(sale.sellerSubtotal)}</TableCell>
                  <TableCell className="text-right">{formatBdt(sale.allocatedCommission)}</TableCell>
                  <TableCell className="text-right font-medium">{formatBdt(sale.sellerNetEarning)}</TableCell>
                </TableRow>
              ))}
              {data?.sales.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">No sales found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {meta && (
            <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
              <span>
                Page {meta.page} of {meta.totalPages} · {meta.total} order{meta.total === 1 ? "" : "s"}
              </span>
              <span className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
                  <ChevronLeft className="size-3.5" aria-hidden="true" /> Prev
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
                  Next <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
}

// ============================================================
// Earnings summary + monthly chart (no chart library needed)
// ============================================================

function SellerEarnings() {
  const { data, state, error, reload } = useDashboardResource<EarningsData>("/api/seller/dashboard/earnings");
  const earnings = data?.earnings;
  const monthly = (earnings?.monthly ?? []).slice(-12);
  const maxValue = Math.max(1, ...monthly.map((m) => Math.max(m.grossSales, m.netEarnings)));

  return (
    <section aria-labelledby="earnings-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="earnings-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Earnings</h2>
        <Button variant="outline" size="sm" onClick={reload} disabled={state === "loading"}>
          <RefreshCw className="size-3.5" aria-hidden="true" /> Refresh
        </Button>
      </div>

      {state !== "ready" ? (
        <StateMessage state={state} error={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Gross sales" value={formatBdt(earnings?.grossSales ?? 0)} tone="primary" />
            <StatCard label="Platform commission" value={formatBdt(earnings?.platformCommission ?? 0)} />
            <StatCard label="Net earnings" value={formatBdt(earnings?.netEarnings ?? 0)} tone="positive" hint="Historical total - not a withdrawable balance" />
            <StatCard label="Completed orders" value={earnings?.completedOrders ?? 0} />
          </div>

          <div className="rounded-xl border border-border bg-card p-4 text-sm">
            <p className="text-muted-foreground">
              Pending payments (not earnings): <span className="font-medium text-foreground">{formatBdt(earnings?.pendingNetEarnings ?? 0)}</span>{" "}
              across {earnings?.pendingOrders ?? 0} order{earnings?.pendingOrders === 1 ? "" : "s"}.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Refunded orders: {earnings?.refundedOrders ?? 0} · Failed payments: {earnings?.failedOrders ?? 0} (excluded from earnings).
              No payout or withdrawal system exists.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-foreground">Monthly sales &amp; earnings</h3>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="inline-block size-2.5 rounded-sm bg-primary" aria-hidden="true" /> Gross</span>
                <span className="flex items-center gap-1"><span className="inline-block size-2.5 rounded-sm bg-emerald-500" aria-hidden="true" /> Net</span>
              </div>
            </div>
            {monthly.length === 0 ? (
              <p className="text-sm text-muted-foreground">No completed sales yet.</p>
            ) : (
              <div className="flex items-end gap-3 overflow-x-auto pb-2" role="img" aria-label="Monthly gross sales and net earnings chart">
                {monthly.map((month) => (
                  <div key={month.month} className="flex min-w-14 flex-1 flex-col items-center gap-1">
                    <div className="flex h-32 w-full items-end justify-center gap-1">
                      <div
                        className="w-1/3 rounded-t-sm bg-primary"
                        style={{ height: `${Math.max(2, Math.round((month.grossSales / maxValue) * 100))}%` }}
                        title={`${month.month} gross: ${formatBdt(month.grossSales)}`}
                      />
                      <div
                        className="w-1/3 rounded-t-sm bg-emerald-500"
                        style={{ height: `${Math.max(2, Math.round((month.netEarnings / maxValue) * 100))}%` }}
                        title={`${month.month} net: ${formatBdt(month.netEarnings)}`}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{month.month.slice(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

// ============================================================
// Product performance (paginated)
// ============================================================

const PERFORMANCE_PAGE_SIZE = 5;

function SellerProductPerformance() {
  const [page, setPage] = useState(1);
  const { data, meta, state, error, reload } = useDashboardResource<PerformanceData>(
    `/api/seller/dashboard/products/performance?page=${page}&limit=${PERFORMANCE_PAGE_SIZE}`
  );

  return (
    <section aria-labelledby="performance-heading" className="space-y-3">
      <h2 id="performance-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Product performance</h2>

      {state !== "ready" ? (
        <StateMessage state={state} error={error} onRetry={reload} />
      ) : (
        <>
          <Table>
            <TableHead>
              <tr>
                <TableCell>Product</TableCell>
                <TableCell className="text-center">Status</TableCell>
                <TableCell className="text-right">Units sold</TableCell>
                <TableCell className="text-right">Gross sales</TableCell>
                <TableCell className="text-right">Orders</TableCell>
              </tr>
            </TableHead>
            <TableBody>
              {data?.products.map((product) => (
                <TableRow key={product.productId}>
                  <TableCell className="max-w-64 truncate">{product.title ?? product.productId}</TableCell>
                  <TableCell className="text-center">
                    <span className="text-xs text-muted-foreground">
                      {product.approvalStatus ?? "unknown"}{product.active === false ? " (inactive)" : ""}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">{product.unitsSold}</TableCell>
                  <TableCell className="text-right">{formatBdt(product.grossSales)}</TableCell>
                  <TableCell className="text-right">{product.ordersContaining}</TableCell>
                </TableRow>
              ))}
              {data?.products.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">No product sales yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {meta && (
            <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
              <span>
                Page {meta.page} of {meta.totalPages} · {meta.total} product{meta.total === 1 ? "" : "s"}
              </span>
              <span className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!meta.hasPrevPage}>
                  <ChevronLeft className="size-3.5" aria-hidden="true" /> Prev
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}>
                  Next <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
}

// ============================================================
// Reviews on this seller's products
// ============================================================

interface SellerReviewRow {
  id: string;
  productId: string;
  productTitle: string | null;
  rating: number;
  content?: string;
  moderationStatus: "pending" | "approved" | "rejected";
  verifiedPurchase: boolean;
  createdAt: string;
}

function SellerReviews() {
  const { data, state, error, reload } = useDashboardResource<{ reviews: SellerReviewRow[] }>(
    "/api/seller/dashboard/reviews?limit=5"
  );

  return (
    <section aria-labelledby="seller-reviews-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="seller-reviews-heading" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Reviews</h2>
        <Button variant="outline" size="sm" onClick={reload} disabled={state === "loading"}>
          <RefreshCw className="size-3.5" aria-hidden="true" /> Refresh
        </Button>
      </div>

      {state !== "ready" ? (
        <StateMessage state={state} error={error} onRetry={reload} />
      ) : (
        <Table>
          <TableHead>
            <tr>
              <TableCell>Product</TableCell>
              <TableCell className="text-center">Rating</TableCell>
              <TableCell>Review</TableCell>
              <TableCell className="text-center">Status</TableCell>
              <TableCell className="text-right">Date</TableCell>
            </tr>
          </TableHead>
          <TableBody>
            {data?.reviews.map((review) => (
              <TableRow key={review.id}>
                <TableCell className="max-w-40 truncate">{review.productTitle ?? review.productId}</TableCell>
                <TableCell className="text-center">{review.rating}/5</TableCell>
                <TableCell className="max-w-64 truncate">{review.content ?? "—"}</TableCell>
                <TableCell className="text-center"><span className="status-badge">{review.moderationStatus}</span></TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
            {data?.reviews.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">No reviews on your products yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

// ============================================================
// Page
// ============================================================

export default function SellerDashboard() {
  const { isPending: authPending, authorized } = useRequireRole(["seller"]);

  if (authPending || !authorized) return null;

  return (
    <div className="min-h-screen">
      <DashboardTopNav />
      <DashboardSidebar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="space-y-10 pt-6 pb-12">
            <SellerOverview />
            <SellerEarnings />
            <SellerSalesHistory />
            <SellerProductPerformance />
            <SellerReviews />
          </div>
        </FadeIn>
      </main>
    </div>
  );
}
