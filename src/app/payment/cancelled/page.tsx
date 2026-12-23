"use client";

import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Layers } from "lucide-react";

/**
 * Payment cancellation result page.
 *
 * Cancelling in the browser does not necessarily cancel the gateway
 * transaction. No definitive state is claimed and no charge information from
 * the URL is displayed; authoritative status lives on the buyer order page.
 */
export default function PaymentCancelledPage() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-12">
      <div className="max-w-xl mx-auto space-y-6">
        <FadeIn>
          <div className="flex items-center gap-3 mb-4">
            <Layers className="size-6 text-primary" aria-hidden="true" />
            <span className="text-2xl font-bold text-foreground">Payment cancelled</span>
          </div>
          <p className="text-muted-foreground">
            You left the payment page before completing the payment. If a payment was still processed by the gateway,
            your order will be updated automatically after verification.
          </p>
        </FadeIn>

        <FadeIn className="mt-8" delay={0.2}>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild className="flex-1">
              <Link href="/checkout">Back to checkout</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/dashboard/buyer">Check order status</Link>
            </Button>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
