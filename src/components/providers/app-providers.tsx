"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/providers/theme-provider";

/**
 * Shared application providers.
 * - ThemeProvider owns the single theme state (persisted in localStorage).
 * - MotionConfig keeps animation consistent and respects reduced-motion.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
}
