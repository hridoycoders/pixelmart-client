"use client";

// Seller application page: a Buyer applies, an Admin approves, and the
// account role changes server-side (nothing is stored in the browser).

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/providers/auth-provider";
import { apiRequest } from "@/lib/api";
import { Loader2, Store } from "lucide-react";

interface SellerApplicationStatus {
  id: string;
  storeName: string;
  storeDescription: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export default function BecomeSellerPage() {
  const { user, isPending } = useAuth();
  const router = useRouter();

  const [application, setApplication] = useState<SellerApplicationStatus | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const payload = await apiRequest<{ data: { application: SellerApplicationStatus | null } }>(
        "/api/buyer/seller-applications/me"
      );
      setApplication(payload.data.application);
      setState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your application");
      setState("error");
    }
  }, []);

  useEffect(() => {
    if (isPending || !user || user.role !== "buyer") return;
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [isPending, user, load]);

  const submit = async () => {
    if (submitting) return; // duplicate-submit protection
    setSubmitting(true);
    setFormError(null);
    try {
      await apiRequest("/api/buyer/seller-applications", {
        method: "POST",
        body: { storeName: storeName.trim(), storeDescription: storeDescription.trim() },
      });
      setStoreName("");
      setStoreDescription("");
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not submit application");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <main className="min-h-screen bg-background p-8">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-background p-4 sm:p-8">
        <FadeIn>
          <div className="max-w-2xl mx-auto rounded-xl border border-border bg-card p-6 space-y-3">
            <h1 className="text-2xl font-bold text-foreground">Become a Seller</h1>
            <p className="text-muted-foreground">Sign in as a buyer to apply for a seller account.</p>
            <Button asChild>
              <Link href="/login?redirect=/become-seller">Sign in</Link>
            </Button>
          </div>
        </FadeIn>
      </main>
    );
  }

  const canApply = user.role === "buyer" && (!application || application.status === "rejected");

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <FadeIn>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
            <Store className="size-6" aria-hidden="true" /> Become a Seller
          </h1>
          <p className="text-muted-foreground">Apply for a seller account. An admin reviews every application.</p>
        </FadeIn>

        {(user.role === "seller" || user.role === "admin") && (
          <div className="rounded-xl border border-border bg-card p-6 space-y-3">
            <p className="text-foreground">Your account already has the <strong>{user.role}</strong> role.</p>
            <Button onClick={() => router.push(`/dashboard/${user.role}`)}>Open dashboard</Button>
          </div>
        )}

        {user.role === "buyer" && state === "loading" && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading your application…
          </p>
        )}

        {user.role === "buyer" && state === "error" && <p className="text-sm text-destructive">{error}</p>}

        {user.role === "buyer" && state === "ready" && application?.status === "pending" && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-6 space-y-2">
            <p className="font-medium text-foreground">Application pending review</p>
            <p className="text-sm text-muted-foreground">
              Store: <strong>{application.storeName}</strong> · submitted {new Date(application.createdAt).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">You will get Seller access automatically once an admin approves it.</p>
          </div>
        )}

        {user.role === "buyer" && state === "ready" && application?.status === "approved" && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-3">
            <p className="font-medium text-foreground">Application approved</p>
            <p className="text-sm text-muted-foreground">Your account now has Seller access.</p>
            <Button onClick={() => router.push("/dashboard/seller")}>Open seller dashboard</Button>
          </div>
        )}

        {user.role === "buyer" && state === "ready" && application?.status === "rejected" && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 space-y-2">
            <p className="font-medium text-foreground">Application rejected</p>
            {application.rejectionReason && <p className="text-sm text-muted-foreground">Reason: {application.rejectionReason}</p>}
            <p className="text-sm text-muted-foreground">You may submit a new application below.</p>
          </div>
        )}

        {canApply && state !== "loading" && (
          <div className="rounded-xl border border-border bg-card p-6 space-y-3">
            <h2 className="font-medium text-foreground">Apply for a seller account</h2>
            <Input placeholder="Store name" value={storeName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStoreName(e.target.value)} disabled={submitting} aria-label="Store name" />
            <textarea
              placeholder="Describe your store and what you sell (10-2000 characters)"
              value={storeDescription}
              onChange={(e) => setStoreDescription(e.target.value)}
              rows={4}
              maxLength={2000}
              disabled={submitting}
              className="w-full rounded-lg border border-border bg-background p-2 text-sm"
              aria-label="Store description"
            />
            {formError && <p className="text-sm text-destructive">{formError}</p>}
            <Button
              onClick={() => void submit()}
              disabled={submitting || storeName.trim().length < 2 || storeDescription.trim().length < 10}
            >
              {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Submit application
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
