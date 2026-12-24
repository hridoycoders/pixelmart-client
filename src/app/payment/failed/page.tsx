"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";
import { PaymentResultShell } from "@/components/payment/payment-result-shell";
import { Button } from "@/components/ui/button";

/**
 * Payment failure result page.
 *
 * A browser redirect here is NOT proof that the payment failed - the gateway
 * may still report a successful transaction later. The page therefore never
 * claims a definitive failure and never shows gateway-supplied text from the
 * URL. Authoritative status lives on the buyer order page.
 */
export default function PaymentFailedPage() {
  return (
    <PaymentResultShell
      tone="danger"
      icon={XCircle}
      eyebrow="Payment not completed"
      title="Payment was not completed in this browser session"
      description={
        <>
          <p>
            No new charge was made by PixelMart from this redirect. If money was deducted from your
            account, the order will be completed automatically once the payment gateway confirms the
            transaction.
          </p>
          <p>Check your order status before trying to pay again.</p>
        </>
      }
      actions={
        <>
          <Button asChild className="flex-1">
            <Link href="/dashboard/buyer">Check order status</Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/checkout">Back to checkout</Link>
          </Button>
        </>
      }
    />
  );
}
