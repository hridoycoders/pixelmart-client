"use client";

// Cart page: review items, change quantities, remove items, clear the cart
// and continue to checkout. All values come from the server cart API.

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { ApiError, apiRequest, formatBdt, type CartData } from "@/lib/api";
import { Loader2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";

type LoadState = "loading" | "ready" | "unauthenticated" | "error";

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartData | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const load = useCallback(async () => {
    try {
      const payload = await apiRequest<{ data: CartData }>("/api/buyer/cart");
      setCart(payload.data);
      setState("ready");
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        setState("unauthenticated");
        return;
      }
      setError(err instanceof Error ? err.message : "Could not load your cart");
      setState("error");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (state === "unauthenticated") {
      router.replace("/login?redirect=/cart");
    }
  }, [state, router]);

  const updateQuantity = async (productId: string, quantity: number) => {
    if (busyProductId) return; // duplicate-request protection
    if (quantity < 1) return;
    setBusyProductId(productId);
    setError(null);
    try {
      const payload = await apiRequest<{ data: CartData }>(`/api/buyer/cart/${productId}`, {
        method: "PATCH",
        body: { quantity },
      });
      setCart(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update quantity");
    } finally {
      setBusyProductId(null);
    }
  };

  const removeItem = async (productId: string) => {
    if (busyProductId) return;
    setBusyProductId(productId);
    setError(null);
    try {
      const payload = await apiRequest<{ data: CartData }>(`/api/buyer/cart/${productId}`, { method: "DELETE" });
      setCart(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove item");
    } finally {
      setBusyProductId(null);
    }
  };

  const clearCart = async () => {
    if (clearing) return;
    if (!window.confirm("Remove all items from your cart?")) return;
    setClearing(true);
    setError(null);
    try {
      const payload = await apiRequest<{ data: CartData }>("/api/buyer/cart", { method: "DELETE" });
      setCart(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clear the cart");
    } finally {
      setClearing(false);
    }
  };

  const items = cart?.items ?? [];
  const total = cart?.totalValue ?? 0;

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <FadeIn>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
            <ShoppingCart className="size-6" aria-hidden="true" /> Your Cart
          </h1>
          <p className="text-muted-foreground">Review your items before checkout</p>
        </FadeIn>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {state === "loading" && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading your cart…
          </p>
        )}
        {state === "unauthenticated" && (
          <p className="text-sm text-muted-foreground">
            Please <Link href="/login?redirect=/cart" className="text-primary underline">sign in</Link> to view your cart.
          </p>
        )}

        {state === "ready" && items.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-6 space-y-2">
            <p className="font-medium text-foreground">Your cart is empty</p>
            <Button asChild variant="outline">
              <Link href="/explore">Browse products</Link>
            </Button>
          </div>
        )}

        {state === "ready" && items.length > 0 && (
          <FadeIn delay={0.1}>
            <div className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
              <ul className="divide-y divide-border/70">
                {items.map((item) => (
                  <li key={item.productId} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{item.productTitle}</p>
                      <p className="text-xs text-muted-foreground">Seller: {item.seller}</p>
                      <p className="text-sm text-muted-foreground">{formatBdt(item.currentPrice)} each</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1" role="group" aria-label={`Quantity for ${item.productTitle}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void updateQuantity(item.productId, item.quantity - 1)}
                          disabled={busyProductId === item.productId || item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void updateQuantity(item.productId, item.quantity + 1)}
                          disabled={busyProductId === item.productId}
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>

                      <span className="w-28 text-right text-sm font-medium text-foreground">{formatBdt(item.lineSubtotal)}</span>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void removeItem(item.productId)}
                        disabled={busyProductId === item.productId}
                        aria-label={`Remove ${item.productTitle}`}
                      >
                        <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-border/70 pt-4">
                <span className="text-base font-medium text-foreground">Subtotal</span>
                <span className="text-xl font-bold text-primary">{formatBdt(total)}</span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button onClick={() => router.push("/checkout")} className="flex-1" disabled={clearing || busyProductId !== null}>
                  Proceed to checkout
                </Button>
                <Button variant="outline" onClick={() => void clearCart()} disabled={clearing} className="sm:w-40">
                  {clearing ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  Clear cart
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">Total is verified by the server at checkout - the browser never calculates the payable amount.</p>
            </div>
          </FadeIn>
        )}
      </div>
    </main>
  );
}
