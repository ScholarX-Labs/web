"use client";

import { Target } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { APPLE_EASE_OUT } from "@/lib/ai-search-animations";

interface MatchScoreCardProps {
  matchPercentage: number;
}

export function MatchScoreCard({ matchPercentage }: MatchScoreCardProps) {
  const t = useTranslations("aiSearch.modal");
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(matchPercentage)));

  return (
    <div className="rounded-2xl border border-border/75 bg-card p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Target
            className="size-4 text-scholar-blue"
            aria-hidden="true"
          />
          <span className="text-[13px] font-medium text-muted-foreground">
            {t("matchScore")}
          </span>
        </div>
        <span className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
          {clamped}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-label={t("matchScore")}
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <motion.div
          className="h-full w-full origin-left rounded-full bg-scholar-blue rtl:origin-right"
          initial={{ scaleX: prefersReducedMotion ? clamped / 100 : 0 }}
          animate={{ scaleX: clamped / 100 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.65,
            delay: prefersReducedMotion ? 0 : 0.18,
            ease: APPLE_EASE_OUT,
          }}
        />
      </div>
    </div>
  );
}
