"use client";

import { Star } from "lucide-react";

type RatingValue = number | { average: number; count: number };

export function RatingStars({
  value,
  className,
  size = "size-3.5",
}: {
  value: RatingValue;
  className?: string;
  size?: string;
}) {
  const stars: React.ReactElement[] = [];

  if (typeof value === "number") {
    const fullStars = Math.floor(value);
    const hasHalfStar = value % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className={`${size} filled`} aria-hidden="true" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<Star key={i} className={`${size}`} aria-hidden="true" />);
      } else {
        stars.push(<Star key={i} className={`${size} empty`} aria-hidden="true" />);
      }
    }
  } else {
    // Handle object form
    const { average, count } = value;
    const fullStars = Math.floor(average);
    const hasHalfStar = average % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className={`${size} filled`} aria-hidden="true" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<Star key={i} className={`${size}`} aria-hidden="true" />);
      } else {
        stars.push(<Star key={i} className={`${size} empty`} aria-hidden="true" />);
      }
    }
  }

  return <span className={className}>{stars}</span>;
}