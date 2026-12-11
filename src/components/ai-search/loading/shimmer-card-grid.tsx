"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import type { CardConfig } from "./stage-timeline";
import { Skeleton } from "@/components/ui/skeleton";
import { shimmerCardVariants } from "@/lib/ai-search-animations";
import { cn } from "@/lib/utils";

interface ShimmerCardProps {
  delaySeconds: number;
}

const ShimmerCard = memo(function ShimmerCard({ delaySeconds }: ShimmerCardProps) {
  return (
    <motion.div
      variants={shimmerCardVariants}
      initial="initial"
      animate="animate"
      custom={delaySeconds}
      exit="exit"
      className="shimmer-card-aurora relative overflow-hidden rounded-2xl border border-border/70 bg-card/85 p-5 shadow-xs"
    >
      <div className="shimmer-sweep" aria-hidden="true" />

      <div className="shimmer-card-content relative z-10 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>

        <div className="mt-2 space-y-2">
          <Skeleton className="h-4 w-3/4 rounded-lg" />
          <Skeleton className="h-3 w-1/2 rounded-lg" />
        </div>

        <div className="mt-5 space-y-2">
          <Skeleton className="h-2.5 w-full rounded-full" />
          <Skeleton className="h-2.5 w-4/5 rounded-full" />
          <Skeleton className="mt-5 h-9 w-full rounded-lg" />
        </div>
      </div>
    </motion.div>
  );
});

interface ShimmerCardGridProps {
  cardConfig: CardConfig;
  cardCount?: number;
}

export function ShimmerCardGrid({
  cardConfig,
  cardCount = 6,
}: ShimmerCardGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3",
        cardConfig.auroraEnabled && "aurora-active",
        cardConfig.floatEnabled && "float-active",
      )}
      style={
        {
          "--aurora-color": cardConfig.glowColor,
          "--shimmer-opacity": cardConfig.shimmerOpacity,
        } as React.CSSProperties
      }
    >
      {Array.from({ length: cardCount }).map((_, i) => (
        <ShimmerCard key={i} delaySeconds={i * 0.06} />
      ))}
    </div>
  );
}
