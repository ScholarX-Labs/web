"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import type { IndicatorConfig } from "./stage-timeline";
import { APPLE_EASE_OUT, stageTextVariants } from "@/lib/ai-search-animations";

interface ThinkingStageIndicatorProps {
  indicatorConfig: IndicatorConfig;
  progress: number;
}

export function ThinkingStageIndicator({
  indicatorConfig,
  progress,
}: ThinkingStageIndicatorProps) {
  const t = useTranslations("aiSearch");
  const label = t(`loading.stages.${indicatorConfig.labelKey}`);
  const percent = Math.round(progress * 100);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3">
      <AnimatePresence mode="wait">
        <motion.p
          key={indicatorConfig.stage}
          variants={stageTextVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="text-center text-sm font-semibold tracking-wide text-foreground/85"
          role="status"
          aria-live="polite"
        >
          <span
            className={`bg-gradient-to-r ${indicatorConfig.gradient} bg-clip-text text-transparent`}
          >
            {label}
          </span>
        </motion.p>
      </AnimatePresence>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={label}
        className="h-1 w-full overflow-hidden rounded-full bg-foreground/10"
      >
        <motion.div
          className={`h-full w-full origin-left rounded-full bg-gradient-to-r rtl:origin-right ${indicatorConfig.gradient}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress }}
          transition={{ duration: 0.65, ease: APPLE_EASE_OUT }}
        />
      </div>
    </div>
  );
}
