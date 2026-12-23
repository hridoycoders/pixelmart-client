"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge, OrderStatusBadge } from "@/components/orders/order-status-badges";
import {
  ApiError,
  apiRequest,
  formatBdt,
  PENDING_ORDER_STORAGE_KEY,
  type OrderDetail,
} from "@/lib/api";
import { CheckCircle, Clock, Loader2, RefreshCw, XCircle } from "lucide-react";

type PageState =
  | "no-reference"   // no order id available at all
  | "loading"        // fetching authoritative status
  | "pending"        // order found, payment not completed (verification may still be in flight)
  | "paid"           // backend confirms paymentStatus completed
  | "unauthorized"   // session missing/expired
  | "error";         // network or not-found error

const POLL_INTERVAL_MS = 5000;
const MAX_POLLS = 24; // ~2 minutes of automatic checks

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

    const check = async () => {
      try {
        const payload = await apiRequest<{ data: { order: OrderDetail } }>(`/api/buyer/orders/${id}`);
        if (cancelled) return;
        const fetched = payload.data.order;
        setOrder(fetched);
        if (fetched.paymentStatus === "completed") {
          sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY);
          setState("paid");
        } else {
          setState("pending");
        }
      } catch (err) {
        if (cancelled) return;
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
      if (polls >= MAX_POLLS) {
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
      <div className="flex min-h-[50vh] items-center justify-center p-4">
        <div className="space-y-4 text-center">
          <Loader2 className="mx-auto size-10 animate-spin text-primary" aria-hidden="true" />
          <p className="text-muted-foreground">Checking your payment status…</p>
        </div>
      </div>
    );
  }

  if (state === "no-reference") {
    return (
      <StatusShell icon={<Clock className="size-6 text-muted-foreground" aria-hidden="true" />} title="No order reference found">
        <p className="text-muted-foreground">
          We could not find an order to check. If you just paid, open your order history to see its verified status.
        </p>
        <Button asChild className="mt-4">
          <Link href="/dashboard/buyer">Go to my orders</Link>
        </Button>
      </StatusShell>
    );
  }

  if (state === "unauthorized") {
    return (
      <StatusShell icon={<XCircle className="size-6 text-destructive" aria-hidden="true" />} title="Please sign in">
        <p className="text-muted-foreground">Your session has expired. Sign in to see your verified payment status.</p>
        <Button asChild className="mt-4">
          <Link href="/login">Sign in</Link>
        </Button>
      </StatusShell>
    );
  }

  if (state === "error") {
    return (
      <StatusShell icon={<XCircle className="size-6 text-destructive" aria-hidden="true" />} title="Could not check status">
        <p className="text-muted-foreground">{errorMessage}</p>
        <Button variant="outline" onClick={handleRefresh} className="mt-4">
          <RefreshCw className="size-4" aria-hidden="true" /> Try again
        </Button>
      </StatusShell>
    );
  }

  if (state === "pending") {
    return (
      <StatusShell
        icon={<Clock className="size-6 text-amber-500" aria-hidden="true" />}
        title="Payment verification pending"
      >
        <p className="text-muted-foreground">
          We have not received verified confirmation from the payment gateway yet. This page updates automatically.
          <strong className="text-foreground"> Do not pay again</strong> while this payment is being verified - if you
          were charged, the gateway notification will complete this order.
        </p>
        {order && (
          <div className="mt-4 rounded-xl border border-border bg-card p-4 text-sm space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <PaymentStatusBadge status={order.paymentStatus} />
              <OrderStatusBadge status={order.orderStatus} />
            </div>
            <p className="text-muted-foreground">
              Order <span className="font-mono text-foreground">{order.id}</span>
            </p>
            <p className="text-muted-foreground">
              Total: <span className="font-medium text-foreground">{formatBdt(order.total)}</span>
            </p>
          </div>
        )}
        <Button variant="outline" onClick={handleRefresh} className="mt-4">
          <RefreshCw className="size-4" aria-hidden="true" /> Check status now
        </Button>
      </StatusShell>
    );
  }

  // state === "paid" - success is shown ONLY after the backend confirmed it.
  return (
    <StatusShell icon={<CheckCircle className="size-6 text-emerald-500" aria-hidden="true" />} title="Payment successful">
      <p className="text-muted-foreground">Your payment has been verified and your order is marked as paid.</p>
      {order && (
        <div className="mt-4 rounded-xl border border-border bg-card p-4 text-sm space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <PaymentStatusBadge status={order.paymentStatus} />
            <OrderStatusBadge status={order.orderStatus} />
          </div>
          <p className="text-muted-foreground">
            Order <span className="font-mono text-foreground">{order.id}</span>
          </p>
          <p className="text-muted-foreground">
            Total: <span className="font-medium text-foreground">{formatBdt(order.total)}</span>
          </p>
        </div>
      )}
      <Button asChild className="mt-4">
        <Link href="/dashboard/buyer">View my orders</Link>
      </Button>
    </StatusShell>
  );
}

function StatusShell({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-12">
      <div className="max-w-xl mx-auto space-y-4">
        <FadeIn>
          <div className="flex items-center gap-3">
            {icon}
            <h2 className="text-2xl font-bold text-foreground">{title}</h2>
          </div>
          <div className="mt-3 text-sm sm:text-base">{children}</div>
        </FadeIn>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
