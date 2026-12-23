"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ApiError,
  apiRequest,
  formatBdt,
  getSafeGatewayUrl,
  PENDING_ORDER_STORAGE_KEY,
  type CartData,
  type PaymentInitiation,
} from "@/lib/api";
import { CreditCard, Loader2, ShoppingCart } from "lucide-react";

type CartState = "loading" | "ready" | "unauthenticated" | "error";

interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address1: string;
  city: string;
}

const EMPTY_CUSTOMER: CustomerDetails = {
  name: "",
  email: "",
  phone: "",
  address1: "",
  city: "",
};

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CartData | null>(null);
  const [cartState, setCartState] = useState<CartState>("loading");
  const [cartError, setCartError] = useState<string | null>(null);

  const [customer, setCustomer] = useState<CustomerDetails>(EMPTY_CUSTOMER);
  const [customerError, setCustomerError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  // Order created during this checkout. Reused on payment retry so a failed
  // payment initiation never creates a duplicate order.
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  // Guards against repeated clicks / double submits.
  const submittingRef = useRef(false);

  const loadCart = useCallback(async () => {
    try {
      const payload = await apiRequest<{ data: CartData }>("/api/buyer/cart");
      setCart(payload.data);
      setCartState("ready");
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        setCartState("unauthenticated");
        return;
      }
      setCartState("error");
      setCartError(err instanceof Error ? err.message : "Failed to load your cart");
    }
  }, []);

  useEffect(() => {
    // Deferred so the state updates happen outside the effect body
    // (react-hooks/set-state-in-effect).
    const timer = setTimeout(() => void loadCart(), 0);
    return () => clearTimeout(timer);
  }, [loadCart]);

  // Unauthenticated buyers are sent to login, then back to checkout.
  useEffect(() => {
    if (cartState === "unauthenticated") {
      router.replace("/login?redirect=/checkout");
    }
  }, [cartState, router]);

  const updateCustomer = (field: keyof CustomerDetails, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  };

  const validateCustomer = (): string | null => {
    if (!customer.name.trim()) return "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) return "Please enter a valid email address.";
    if (customer.phone.trim().length < 6) return "Please enter a valid phone number.";
    if (!customer.address1.trim()) return "Please enter your address.";
    if (!customer.city.trim()) return "Please enter your city.";
    return null;
  };

  const handleCheckout = async () => {
    // Duplicate-submit protection: ignore clicks while a request is in flight.
    if (submittingRef.current) return;

    setError(null);
    setStatusMessage(null);

    const validationMessage = validateCustomer();
    if (validationMessage) {
      setCustomerError(validationMessage);
      return;
    }
    setCustomerError(null);

    submittingRef.current = true;
    setSubmitting(true);

    try {
      let orderId = createdOrderId;

      if (!orderId) {
        // 1. Create the order from the server-side cart.
        //    Only product identifiers/quantities are sent; the server ignores
        //    all financial values and recomputes everything.
        setStatusMessage("Creating your order…");
        const orderPayload = await apiRequest<{ data: { order: { id: string } } }>("/api/buyer/orders", {
          method: "POST",
          body: {
            items: (cart?.items ?? []).map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
          },
        });
        orderId = orderPayload.data.order.id;
        setCreatedOrderId(orderId);
        sessionStorage.setItem(PENDING_ORDER_STORAGE_KEY, orderId);
      }

      // 2. Initiate the hosted payment session for that order.
      //    The amount is derived server-side from the persisted order.
      setStatusMessage("Opening secure payment page…");
      const paymentPayload = await apiRequest<{ data: { payment: PaymentInitiation } }>(
        "/api/buyer/payments/initiate",
        {
          method: "POST",
          body: {
            orderId,
            customer: {
              name: customer.name.trim(),
              email: customer.email.trim(),
              phone: customer.phone.trim(),
              address1: customer.address1.trim(),
              city: customer.city.trim(),
            },
          },
        }
      );

      // 3. Validate the hosted URL before redirecting.
      const gatewayUrl = getSafeGatewayUrl(paymentPayload.data.payment.gatewayPageURL);
      if (!gatewayUrl) {
        throw new ApiError("The payment gateway returned an unsupported checkout URL. No redirect was performed.", {
          code: "ERR_UNSAFE_GATEWAY_URL",
        });
      }

      // 4. Leave PixelMart for the SSLCOMMERZ hosted page.
      window.location.assign(gatewayUrl);
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        setError("Your session has expired. Please sign in again before checking out.");
      } else {
        setError(err instanceof Error ? err.message : "Payment initiation failed");
      }
      if (createdOrderId) {
        setStatusMessage(
          "Your order was created but the payment page could not be opened. Retrying will reuse the same order - no duplicate order will be created."
        );
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const items = cart?.items ?? [];
  const total = cart?.totalValue ?? 0;

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8 sm:px-12">
      <div className="max-w-3xl mx-auto space-y-6">
        <FadeIn>
          <h2 className="text-2xl font-bold text-foreground">Checkout</h2>
          <p className="text-muted-foreground">Review your cart before payment</p>
        </FadeIn>

        {cartState === "loading" && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Loading your cart…
          </div>
        )}

        {cartState === "unauthenticated" && (
          <div className="rounded-lg border border-border bg-card p-6 space-y-2">
            <p className="font-medium text-foreground">Please sign in to check out</p>
            <p className="text-sm text-muted-foreground">Your session is missing or has expired.</p>
            <Button onClick={() => router.push("/login")} className="mt-2">
              Sign in
            </Button>
          </div>
        )}

        {cartState === "error" && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 space-y-2">
            <p className="text-sm text-destructive">{cartError}</p>
            <Button variant="outline" onClick={() => { setCartState("loading"); setCartError(null); void loadCart(); }}>
              Retry
            </Button>
          </div>
        )}

        {cartState === "ready" && items.length === 0 && (
          <div className="rounded-lg border border-border bg-card p-6 space-y-2">
            <p className="font-medium text-foreground">Your cart is empty</p>
            <Button variant="outline" onClick={() => router.push("/explore")}>
              Browse products
            </Button>
          </div>
        )}

        {cartState === "ready" && items.length > 0 && (
          <FadeIn className="space-y-4" delay={0.1}>
            <div className="rounded-xl border border-border bg-card p-6 space-y-4">
              <h3 className="flex items-center gap-2 font-medium text-foreground">
                <ShoppingCart className="size-4" aria-hidden="true" /> Your items
              </h3>
              <ul className="divide-y divide-border/70">
                {items.map((item) => (
                  <li key={item.productId} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{item.productTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        Seller: {item.seller} · Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="whitespace-nowrap text-sm font-medium text-foreground">
                      {formatBdt(item.lineSubtotal)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-border/70 pt-4">
                <span className="text-base font-medium text-foreground">Total</span>
                <span className="text-xl font-bold text-primary">{formatBdt(total)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <h3 className="font-medium text-foreground">Contact &amp; billing details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input placeholder="Full name" value={customer.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCustomer("name", e.target.value)} disabled={submitting} aria-label="Full name" />
                <Input type="email" placeholder="Email address" value={customer.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCustomer("email", e.target.value)} disabled={submitting} aria-label="Email address" />
                <Input placeholder="Phone number" value={customer.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCustomer("phone", e.target.value)} disabled={submitting} aria-label="Phone number" />
                <Input placeholder="City" value={customer.city} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCustomer("city", e.target.value)} disabled={submitting} aria-label="City" />
                <Input placeholder="Address" value={customer.address1} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCustomer("address1", e.target.value)} disabled={submitting} aria-label="Address" className="sm:col-span-2" />
              </div>
              {customerError && <p className="text-sm text-destructive">{customerError}</p>}
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {statusMessage && <p className="text-sm text-muted-foreground">{statusMessage}</p>}

            <Button onClick={() => void handleCheckout()} disabled={submitting} className="w-full">
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Processing…
                </>
              ) : (
                <>
                  <CreditCard className="size-4" aria-hidden="true" />
                  {createdOrderId ? "Retry payment" : `Pay ${formatBdt(total)} with SSLCOMMERZ`}
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground">
              You will be redirected to the secure SSLCOMMERZ hosted payment page. PixelMart never collects card
              numbers, CVV, PIN or banking credentials.
            </p>
          </FadeIn>
        )}
      </div>
    </main>
  );
}
