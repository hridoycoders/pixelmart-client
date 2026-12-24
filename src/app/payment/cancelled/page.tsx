"use client";

import Link from "next/link";
import { Ban } from "lucide-react";
import { PaymentResultShell } from "@/components/payment/payment-result-shell";
import { Button } from "@/components/ui/button";

/**
 * Payment cancellation result page.
 *
 * Cancelling in the browser does not necessarily cancel the gateway
 * transaction. No definitive state is claimed and no charge information from
 * the URL is displayed; authoritative status lives on the buyer order page.
 */
export default function PaymentCancelledPage() {
  return (
    <PaymentResultShell
      tone="warning"
      icon={Ban}
      eyebrow="Payment cancelled"
      title="You left the payment page before finishing"
      description={
        <p>
          If a payment was still processed by the gateway, your order will be updated automatically after
          server-side verification. Check your order status before attempting payment again.
        </p>
      }
      actions={
        <>
          <Button asChild className="flex-1">
            <Link href="/checkout">Back to checkout</Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/dashboard/buyer">Check order status</Link>
          </Button>
        </>
      }
    />
  );
}
