"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

const fadeInVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

type FadeInProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

/**
 * Lightweight scroll-reveal wrapper built on Framer Motion.
 * MotionConfig(reducedMotion="user") keeps it accessible for users who
 * prefer reduced motion.
 */
export function FadeIn({ children, className, delay = 0 }: FadeInProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={fadeInVariants}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
