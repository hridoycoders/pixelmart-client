"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Shared application providers. Keeps animation behavior consistent and
 * respects the user's reduced-motion preference across the app.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
