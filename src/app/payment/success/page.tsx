"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Clock, Loader2, RefreshCw, ShieldAlert, XCircle } from "lucide-react";
import { PaymentResultShell } from "@/components/payment/payment-result-shell";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/orders/order-status-badges";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApiError,
  apiRequest,
  formatBdt,
  PENDING_ORDER_STORAGE_KEY,
  type OrderDetail,
} from "@/lib/api";
import { formatDateTime } from "@/lib/format";

type PageState =
  | "no-reference" // no order id available at all
  | "loading" // fetching authoritative status
  | "pending" // order found, payment not completed (verification may still be in flight)
  | "paid" // backend confirms paymentStatus completed
  | "unauthorized" // session missing/expired
  | "error"; // network or not-found error

const POLL_INTERVAL_MS = 5000;
const MAX_POLLS = 24; // ~2 minutes of automatic checks

function OrderReferenceCard({ order }: { order: OrderDetail }) {
  return (
    <div className="rounded-2xl border border-border bg-muted/40 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <PaymentStatusBadge status={order.paymentStatus} />
        <OrderStatusBadge status={order.orderStatus} />
      </div>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">Order reference</dt>
          <dd className="truncate font-mono text-xs text-foreground" title={order.id}>
            {order.id}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Total</dt>
          <dd className="font-semibold text-foreground">{formatBdt(order.total)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Placed</dt>
          <dd className="text-foreground">{formatDateTime(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Items</dt>
          <dd className="text-foreground">
            {order.items.reduce((sum, item) => sum + item.quantity, 0)} item
            {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? "" : "s"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  // orderId is only a LOOKUP REFERENCE. The status shown always comes from
  // the authenticated backend API, which enforces ownership.
  const queryOrderId = searchParams.get("orderId") || "";
  const [state, setState] = useState<PageState>("loading");
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);

  useEffect(() => {
    const id = queryOrderId || sessionStorage.getItem(PENDING_ORDER_STORAGE_KEY) || "";
    if (!id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the external sessionStorage reference
      setState("no-reference");
      return;
    }

    let cancelled = false;
    let polls = 0;
    let settled = false;

    const check = async () => {
      try {
        const payload = await apiRequest<{ data: { order: OrderDetail } }>(`/api/buyer/orders/${id}`);
        if (cancelled) return;
        const fetched = payload.data.order;
        setOrder(fetched);
        if (fetched.paymentStatus === "completed") {
          settled = true;
          sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY);
          setState("paid");
        } else {
          setState("pending");
        }
      } catch (err) {
        if (cancelled) return;
        settled = true;
        if (err instanceof ApiError && err.isUnauthorized) {
          setState("unauthorized");
        } else {
          setErrorMessage(err instanceof Error ? err.message : "Could not check your order status.");
          setState("error");
        }
      }
    };

    void check();

    const timer = setInterval(() => {
      if (settled || polls >= MAX_POLLS) {
        clearInterval(timer);
        return;
      }
      polls += 1;
      void check();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [queryOrderId, refreshNonce]);

  const handleRefresh = () => {
    setState("loading");
    setRefreshNonce((nonce) => nonce + 1);
  };

  if (state === "loading") {
    return (
      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="surface space-y-4 p-6 sm:p-8" aria-label="Checking payment status">
            <div className="flex items-center gap-3">
              <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-foreground">
                Checking your payment status…
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Confirming the verified status of your order with the PixelMart server.
            </p>
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (state === "no-reference") {
    return (
      <PaymentResultShell
        tone="info"
        icon={Clock}
        title="No order reference found"
        description="We could not find an order to check. If you just paid, open your order history to see its verified status."
        actions={
          <>
            <Button asChild className="flex-1">
              <Link href="/dashboard/buyer">Go to my orders</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/explore">Explore products</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state === "unauthorized") {
    return (
      <PaymentResultShell
        tone="danger"
        icon={XCircle}
        title="Please sign in"
        description="Your session has expired. Sign in to see your verified payment status."
        actions={
          <Button asChild className="flex-1">
            <Link href="/login">Sign in</Link>
          </Button>
        }
      />
    );
  }

  if (state === "error") {
    return (
      <PaymentResultShell
        tone="danger"
        icon={ShieldAlert}
        title="Could not check status"
        description={errorMessage ?? "Something went wrong while checking your order status."}
        actions={
          <>
            <Button variant="outline" onClick={handleRefresh} className="flex-1">
              <RefreshCw className="size-4" aria-hidden="true" /> Try again
            </Button>
            <Button asChild variant="ghost" className="flex-1">
              <Link href="/dashboard/buyer">Open my orders</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state === "pending") {
    return (
      <PaymentResultShell
        tone="warning"
        icon={Clock}
        title="Payment verification pending"
        description={
          <>
            <p>
              We have not received verified confirmation from the payment gateway yet. This page checks
              automatically for about two minutes.
            </p>
            <p>
              <strong className="font-semibold text-foreground">Do not pay again</strong> while this payment
              is being verified — if you were charged, the gateway notification will complete this order.
            </p>
          </>
        }
        actions={
          <>
            <Button variant="outline" onClick={handleRefresh} className="flex-1">
              <RefreshCw className="size-4" aria-hidden="true" /> Check status now
            </Button>
            <Button asChild variant="ghost" className="flex-1">
              <Link href="/dashboard/buyer">View my orders</Link>
            </Button>
          </>
        }
      >
        {order ? <OrderReferenceCard order={order} /> : null}
        <Alert tone="info">
          You can safely leave this page. Your order will update automatically once the payment gateway
          confirms the transaction.
        </Alert>
      </PaymentResultShell>
    );
  }

  // state === "paid" - success is shown ONLY after the backend confirmed it.
  return (
    <PaymentResultShell
      tone="success"
      icon={CheckCircle2}
      title="Payment successful"
      description="Your payment has been verified and your order is marked as paid."
      actions={
        <>
          <Button asChild className="flex-1">
            <Link href="/dashboard/buyer">View my orders &amp; downloads</Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/explore">Keep exploring</Link>
          </Button>
        </>
      }
    >
      {order ? <OrderReferenceCard order={order} /> : null}
      <Alert tone="success" title="Your files are ready">
        Open your buyer dashboard to download the purchased files through short-lived signed links.
      </Alert>
    </PaymentResultShell>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
