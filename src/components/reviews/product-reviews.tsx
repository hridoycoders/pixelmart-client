"use client";

// Product reviews: public approved reviews + verified-buyer submission +
// edit/delete of the caller's own reviews.
// The backend enforces the verified purchase; the UI only reflects it.

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Loader2, Star } from "lucide-react";

interface ReviewItem {
  id: string;
  rating: number;
  content?: string;
  author: string;
  verifiedPurchase: boolean;
  createdAt: string;
  isMine: boolean;
}

interface ReviewsData {
  reviews: ReviewItem[];
  summary: { averageRating: number; reviewCount: number };
}

type State = "loading" | "ready" | "error";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={value <= Math.round(rating) ? "size-3.5 fill-primary text-primary" : "size-3.5 text-muted-foreground"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const { user } = useAuth();
  const [data, setData] = useState<ReviewsData | null>(null);
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editContent, setEditContent] = useState("");

  const load = useCallback(async () => {
    try {
      const payload = await apiRequest<{ data: ReviewsData }>(`/api/products/${productId}/reviews?limit=20`);
      setData(payload.data);
      setState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reviews");
      setState("error");
    }
  }, [productId]);

  useEffect(() => {
    // Deferred to keep state updates out of the effect body (lint rule).
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  const submitReview = async () => {
    if (submitting) return; // duplicate-submit protection
    setSubmitting(true);
    setFormError(null);
    setFormMessage(null);
    try {
      await apiRequest("/api/buyer/reviews", {
        method: "POST",
        body: { productId, rating, content: content.trim() },
      });
      setFormMessage("Review submitted - it will appear after moderation.");
      setContent("");
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setFormError("Only buyers with a completed purchase of this product can review it.");
      } else if (err instanceof ApiError && err.status === 409) {
        setFormError("You have already reviewed this product.");
      } else {
        setFormError(err instanceof Error ? err.message : "Could not submit review");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const saveEdit = async (reviewId: string) => {
    if (submitting) return;
    setSubmitting(true);
    setFormError(null);
    setFormMessage(null);
    try {
      await apiRequest(`/api/buyer/reviews/${reviewId}`, {
        method: "PATCH",
        body: { rating: editRating, content: editContent.trim() },
      });
      setFormMessage("Review updated - it will re-enter moderation.");
      setEditingId(null);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not update review");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReview = async (reviewId: string) => {
    if (submitting) return;
    if (!window.confirm("Delete your review?")) return;
    setSubmitting(true);
    setFormError(null);
    setFormMessage(null);
    try {
      await apiRequest(`/api/buyer/reviews/${reviewId}`, { method: "DELETE" });
      setFormMessage("Review deleted.");
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not delete review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="reviews-heading" className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="reviews-heading" className="text-lg font-semibold text-foreground">
          Reviews
        </h2>
        {data ? (
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Stars rating={data.summary.averageRating} />
            {data.summary.averageRating.toFixed(1)} / 5 · {data.summary.reviewCount} review
            {data.summary.reviewCount === 1 ? "" : "s"}
          </span>
        ) : null}
      </div>

      {state === "loading" && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading reviews…
        </p>
      )}
      {state === "error" && <p className="text-sm text-destructive">{error}</p>}
      {state === "ready" && data && data.reviews.length === 0 && (
        <p className="text-sm text-muted-foreground">No approved reviews yet.</p>
      )}

      {state === "ready" && data && data.reviews.length > 0 && (
        <ul className="divide-y divide-border/70">
          {data.reviews.map((review) => (
            <li key={review.id} className="space-y-2 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-foreground">{review.author}</span>
                  {review.verifiedPurchase && <span className="text-xs text-emerald-600 dark:text-emerald-400">Verified purchase</span>}
                </span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Stars rating={review.rating} />
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>

              {editingId === review.id ? (
                <div className="space-y-2">
                  <select
                    value={editRating}
                    onChange={(e) => setEditRating(Number(e.target.value))}
                    className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
                    aria-label="Edited rating"
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>
                    ))}
                  </select>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background p-2 text-sm"
                    rows={3}
                    aria-label="Edited review content"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => void saveEdit(review.id)} disabled={submitting}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingId(null)} disabled={submitting}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">{review.content}</p>
              )}

              {review.isMine && editingId !== review.id && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(review.id);
                      setEditRating(review.rating);
                      setEditContent(review.content ?? "");
                    }}
                    disabled={submitting}
                  >
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => void deleteReview(review.id)} disabled={submitting}>
                    Delete
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {user?.role === "buyer" && (
        <div className="space-y-2 border-t border-border/70 pt-4">
          <h3 className="text-sm font-medium text-foreground">Write a review</h3>
          <p className="text-xs text-muted-foreground">Only buyers with a completed purchase can review this product.</p>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
            aria-label="Rating"
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>
            ))}
          </select>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your experience (3-1000 characters)"
            className="w-full rounded-lg border border-border bg-background p-2 text-sm"
            rows={3}
            maxLength={1000}
            aria-label="Review content"
          />
          {formError && <p className="text-sm text-destructive">{formError}</p>}
          {formMessage && <p className="text-sm text-emerald-600 dark:text-emerald-400">{formMessage}</p>}
          <Button onClick={() => void submitReview()} disabled={submitting || content.trim().length < 3}>
            {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Submit review
          </Button>
        </div>
      )}
    </section>
  );
}
