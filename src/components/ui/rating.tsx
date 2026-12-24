import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type RatingValue = number | { average: number; count: number };

/** Five-star rating display (rounded to the nearest whole star). */
export function RatingStars({
  value,
  className,
  size = "size-3.5",
}: {
  value: RatingValue;
  className?: string;
  size?: string;
}) {
  const numeric = typeof value === "number" ? value : value.average;
  const safe = Number.isFinite(numeric) ? Math.max(0, Math.min(5, numeric)) : 0;
  const rounded = Math.round(safe);

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={`${safe.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            size,
            star <= rounded ? "fill-amber-400 text-amber-400" : "fill-transparent text-muted-foreground/35"
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
