"use client";

import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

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
    <main className="min-h-screen bg-background p-4 sm:p-12">
      <div className="max-w-xl mx-auto space-y-6">
        <FadeIn>
          <div className="flex items-center gap-3 mb-4">
            <XCircle className="size-6 text-destructive" aria-hidden="true" />
            <span className="text-2xl font-bold text-foreground">Payment not completed</span>
          </div>
          <p className="text-muted-foreground">
            The payment was not completed in this browser session. No new charge was made by PixelMart.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            If money was deducted from your account, the order will be completed automatically once the payment
            gateway confirms the transaction. Check your order status before trying to pay again.
          </p>
        </FadeIn>

        <FadeIn className="mt-8" delay={0.2}>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild className="flex-1">
              <Link href="/dashboard/buyer">Check order status</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/checkout">Back to checkout</Link>
            </Button>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
