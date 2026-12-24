"use client";

// Product reviews: public approved reviews + verified-buyer submission +
// edit/delete of the caller's own reviews.
// The backend enforces the verified purchase; the UI only reflects it.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { RatingStars } from "@/components/ui/rating";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/input";
import { formatDate, initials } from "@/lib/format";
import { BadgeCheck, Loader2, MessageSquare } from "lucide-react";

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

const RATING_OPTIONS = [5, 4, 3, 2, 1];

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
    <section
      aria-labelledby="reviews-heading"
      className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="reviews-heading" className="font-display text-xl font-bold tracking-tight text-foreground">
          Reviews
        </h2>
        {data ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1.5 text-sm text-muted-foreground">
            <RatingStars value={data.summary.averageRating} />
            <span className="font-semibold text-foreground">
              {data.summary.averageRating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            {data.summary.reviewCount} review{data.summary.reviewCount === 1 ? "" : "s"}
          </span>
        ) : null}
      </div>

      <div className="mt-5 space-y-4">
        {state === "loading" ? (
          <div className="space-y-4" aria-label="Loading reviews">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3.5 w-full max-w-md" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {state === "error" ? <Alert tone="error">{error}</Alert> : null}

        {state === "ready" && data && data.reviews.length === 0 ? (
          <EmptyState
            compact
            icon={MessageSquare}
            title="No approved reviews yet"
            description="Verified buyers can share their experience after a completed purchase. New reviews appear once moderated."
          />
        ) : null}

        {state === "ready" && data && data.reviews.length > 0 ? (
          <ul className="divide-y divide-border">
            {data.reviews.map((review) => (
              <li key={review.id} className="space-y-3 py-4 first:pt-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar className="size-9">
                      <AvatarFallback>{initials(review.author)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-foreground">
                          {review.author}
                        </span>
                        {review.verifiedPurchase ? (
                          <Badge variant="success">
                            <BadgeCheck className="size-3" aria-hidden="true" />
                            Verified purchase
                          </Badge>
                        ) : null}
                      </div>
                      <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <RatingStars value={review.rating} />
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {editingId === review.id ? (
                  <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-3">
                    <Select
                      value={editRating}
                      onChange={(event) => setEditRating(Number(event.target.value))}
                      aria-label="Edited rating"
                      className="h-9 w-36"
                    >
                      {RATING_OPTIONS.map((value) => (
                        <option key={value} value={value}>
                          {value} star{value === 1 ? "" : "s"}
                        </option>
                      ))}
                    </Select>
                    <Textarea
                      value={editContent}
                      onChange={(event) => setEditContent(event.target.value)}
                      rows={3}
                      aria-label="Edited review content"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => void saveEdit(review.id)} disabled={submitting}>
                        {submitting ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
                        Save changes
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingId(null)}
                        disabled={submitting}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  review.content && (
                    <p className="text-sm leading-relaxed text-muted-foreground">{review.content}</p>
                  )
                )}

                {review.isMine && editingId !== review.id ? (
                  <div className="flex flex-wrap gap-2">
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
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => void deleteReview(review.id)}
                      disabled={submitting}
                    >
                      Delete
                    </Button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}

        {formError || formMessage ? (
          <Alert tone={formError ? "error" : "success"}>{formError ?? formMessage}</Alert>
        ) : null}

        {user?.role === "buyer" ? (
          <div className="space-y-3 border-t border-border pt-5">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">Write a review</h3>
              <p className="text-xs text-muted-foreground">
                Only buyers with a completed purchase can review this product.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <div>
                <label htmlFor="review-rating" className="field-label">
                  Rating
                </label>
                <Select
                  id="review-rating"
                  value={rating}
                  onChange={(event) => setRating(Number(event.target.value))}
                  aria-label="Rating"
                >
                  {RATING_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {value} star{value === 1 ? "" : "s"}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="review-content" className="field-label">
                  Your review
                </label>
                <Textarea
                  id="review-content"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Share your experience (3-1000 characters)"
                  rows={3}
                  maxLength={1000}
                  aria-label="Review content"
                />
                <p className="mt-1 text-right text-[11px] text-muted-foreground">
                  {content.trim().length}/1000
                </p>
              </div>
            </div>
            <Button
              onClick={() => void submitReview()}
              disabled={submitting || content.trim().length < 3}
            >
              {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Submit review
            </Button>
          </div>
        ) : !user ? (
          <p className="border-t border-border pt-4 text-sm text-muted-foreground">
            Purchased this product?{" "}
            <Link href="/login" className="font-semibold text-primary underline underline-offset-4">
              Sign in
            </Link>{" "}
            as a buyer to leave a review.
          </p>
        ) : null}
      </div>
    </section>
  );
}
