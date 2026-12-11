/**
 * Framer Motion variants for AI Search.
 * Follows Apple HIG / ProMotion guidelines:
 * - Compositor-only properties (transform, opacity).
 * - Decisive ease-out curves ([0.22, 1, 0.36, 1]) and faster exits than entrances.
 * - No layout-thrashing width/height/borderRadius/boxShadow animations.
 */

import type { Variants } from "framer-motion";

export const APPLE_EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const resultsContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.04,
    },
  },
};

export const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.36,
      ease: APPLE_EASE_OUT,
    },
  },
};

export const emptyStateVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: APPLE_EASE_OUT,
    },
  },
};

export const APPLE_FLUID_EASE = [0.32, 0.72, 0, 1] as const;

export const modalOverlayVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.28, ease: APPLE_FLUID_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

export const modalPanelVariants: Variants = {
  initial: { opacity: 0, scale: 0.92, y: 24 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.44, ease: APPLE_FLUID_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.94,
    y: 16,
    transition: { duration: 0.24, ease: "easeIn" },
  },
};

export const orbContainerVariants: Variants = {
  initial: { opacity: 0, scale: 0.88 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, ease: APPLE_EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.88,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

export const orbPulseVariants: Variants = {
  animate: {
    scale: [1, 1.07, 1],
    transition: {
      duration: 2.8,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const orbRemodelVariants: Variants = {
  animate: {
    scale: [1, 1.08, 1],
    rotate: [0, 8, -8, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export const stageTextVariants: Variants = {
  initial: { opacity: 0, y: 4 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: APPLE_EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.14, ease: "easeIn" },
  },
};

export const shimmerCardVariants: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: (delaySeconds: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      delay: delaySeconds,
      ease: APPLE_EASE_OUT,
    },
  }),
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.18 },
  },
};
