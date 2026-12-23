"use client";

import { cn } from "@/lib/utils";

type PaymentStatus = "pending" | "completed" | "failed" | "refunded";
type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  pending: "Payment pending",
  completed: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  pending: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  completed: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  failed: "border-destructive/40 bg-destructive/10 text-destructive",
  refunded: "border-border bg-muted text-muted-foreground",
};

const ORDER_LABELS: Record<OrderStatus, string> = {
  pending: "Fulfillment pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const ORDER_STYLES: Record<OrderStatus, string> = {
  pending: "border-border bg-muted text-muted-foreground",
  confirmed: "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  shipped: "border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  delivered: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  cancelled: "border-destructive/40 bg-destructive/10 text-destructive",
};

const base = "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium";

/** Financial state of an order (paymentStatus). */
export function PaymentStatusBadge({ status, className }: { status: PaymentStatus; className?: string }) {
  return <span className={cn(base, PAYMENT_STYLES[status] ?? PAYMENT_STYLES.pending, className)}>{PAYMENT_LABELS[status] ?? status}</span>;
}

/** Fulfillment state of an order (orderStatus) - never confused with payment. */
export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return <span className={cn(base, ORDER_STYLES[status] ?? ORDER_STYLES.pending, className)}>{ORDER_LABELS[status] ?? status}</span>;
}
