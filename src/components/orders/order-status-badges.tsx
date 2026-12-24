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
  pending: "border-warning/25 bg-warning/10 text-warning",
  completed: "border-success/25 bg-success/10 text-success",
  failed: "border-destructive/25 bg-destructive/10 text-destructive",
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
  confirmed: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  shipped: "border-primary/25 bg-primary-soft text-primary",
  delivered: "border-success/25 bg-success/10 text-success",
  cancelled: "border-destructive/25 bg-destructive/10 text-destructive",
};

const base =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

/** Financial state of an order (paymentStatus). */
export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, PAYMENT_STYLES[status] ?? PAYMENT_STYLES.pending, className)}>
      {PAYMENT_LABELS[status] ?? status}
    </span>
  );
}

/** Fulfillment state of an order (orderStatus) - never confused with payment. */
export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, ORDER_STYLES[status] ?? ORDER_STYLES.pending, className)}>
      {ORDER_LABELS[status] ?? status}
    </span>
  );
}
