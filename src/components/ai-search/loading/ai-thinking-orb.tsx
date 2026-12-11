"use client";

import type { ComponentType } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { LoadingStage, type OrbConfig } from "./stage-timeline";
import {
  orbContainerVariants,
  orbPulseVariants,
  orbRemodelVariants,
} from "@/lib/ai-search-animations";

interface AIThinkingOrbProps {
  orbConfig: OrbConfig;
}

function ThinkingOrb({ orbConfig }: { orbConfig: OrbConfig }) {
  return (
    <motion.div
      key={LoadingStage.THINKING}
      variants={orbContainerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.div
        variants={orbPulseVariants}
        animate="animate"
        className={`h-16 w-16 rounded-full bg-gradient-to-br ${orbConfig.gradient}`}
        style={{ boxShadow: `0 0 36px ${orbConfig.glowColor}` }}
      />
    </motion.div>
  );
}

function AnalyzingOrb({ orbConfig }: { orbConfig: OrbConfig }) {
  return (
    <motion.div
      key={LoadingStage.ANALYZING}
      variants={orbContainerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="relative h-16 w-16"
    >
      <div
        className={`animate-orbit absolute inset-0 rounded-full bg-gradient-to-br ${orbConfig.gradient}`}
        style={{ width: 12, height: 12, left: "calc(50% - 6px)", top: -6 }}
      />
      <div
        className={`animate-orbit-reverse absolute inset-0 rounded-full bg-gradient-to-br ${orbConfig.gradient}`}
        style={{
          width: 12,
          height: 12,
          left: "calc(50% - 6px)",
          bottom: -6,
          top: "auto",
        }}
      />
      <div className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-foreground/25" />
    </motion.div>
  );
}

function RemodelingOrb({ orbConfig }: { orbConfig: OrbConfig }) {
  return (
    <motion.div
      key={LoadingStage.REMODELING}
      variants={orbContainerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.div
        variants={orbRemodelVariants}
        animate="animate"
        className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${orbConfig.gradient}`}
        style={{ boxShadow: `0 0 36px ${orbConfig.glowColor}` }}
      />
    </motion.div>
  );
}

function CuratingOrb({ orbConfig }: { orbConfig: OrbConfig }) {
  return (
    <motion.div
      key={LoadingStage.CURATING}
      variants={orbContainerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div
        className={`animate-spin-compact h-12 w-12 bg-gradient-to-br ${orbConfig.gradient}`}
        style={{
          clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
          boxShadow: `0 0 28px ${orbConfig.glowColor}`,
        }}
      />
    </motion.div>
  );
}

const ORB_RENDERERS: Record<
  LoadingStage,
  ComponentType<{ orbConfig: OrbConfig }>
> = {
  [LoadingStage.THINKING]: ThinkingOrb,
  [LoadingStage.ANALYZING]: AnalyzingOrb,
  [LoadingStage.REMODELING]: RemodelingOrb,
  [LoadingStage.CURATING]: CuratingOrb,
};

export function AIThinkingOrb({ orbConfig }: AIThinkingOrbProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div className="flex h-28 items-center justify-center" aria-hidden="true">
        <div
          className={`h-14 w-14 rounded-full bg-gradient-to-br ${orbConfig.gradient}`}
          style={{ boxShadow: `0 0 24px ${orbConfig.glowColor}` }}
        />
      </div>
    );
  }

  const ActiveOrb = ORB_RENDERERS[orbConfig.stage];

  return (
    <div
      className="relative flex h-28 w-full items-center justify-center"
      aria-hidden="true"
    >
      <AnimatePresence mode="wait">
        <ActiveOrb key={orbConfig.stage} orbConfig={orbConfig} />
      </AnimatePresence>

      {/* Cross-fading static radial halo (opacity-only, no gradient repaint) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`glow-${orbConfig.stage}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 rounded-full blur-3xl"
          style={{
            background: `radial-gradient(circle, ${orbConfig.glowColor}, transparent 68%)`,
          }}
        />
      </AnimatePresence>
    </div>
  );
}
