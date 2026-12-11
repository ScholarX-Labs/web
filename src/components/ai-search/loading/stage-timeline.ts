"use client";

import { useState, useEffect, useRef } from "react";

export enum LoadingStage {
  THINKING = "thinking",
  ANALYZING = "analyzing",
  REMODELING = "remodeling",
  CURATING = "curating",
}

export interface OrbConfig {
  stage: LoadingStage;
  gradient: string;
  glowColor: string;
}

export interface IndicatorConfig {
  stage: LoadingStage;
  labelKey: LoadingStage;
  gradient: string;
}

export interface CardConfig {
  shimmerOpacity: number;
  auroraEnabled: boolean;
  floatEnabled: boolean;
  glowColor: string;
}

export interface StageConfig {
  orb: OrbConfig;
  indicator: IndicatorConfig;
  card: CardConfig;
  progress: number;
  duration: number;
}

const LOADING_OVERLAY_DELAY_MS = 150;

/**
 * Pure stage configuration ordered chronologically.
 * Stays in active `CURATING` stage until the network request finishes.
 */
export const STAGE_CONFIG: readonly StageConfig[] = [
  {
    orb: {
      stage: LoadingStage.THINKING,
      gradient: "from-sky-400 to-scholar-blue",
      glowColor: "rgba(51, 153, 204, 0.28)",
    },
    indicator: {
      stage: LoadingStage.THINKING,
      labelKey: LoadingStage.THINKING,
      gradient: "from-sky-500 to-scholar-blue-dark",
    },
    card: {
      shimmerOpacity: 0.06,
      auroraEnabled: false,
      floatEnabled: false,
      glowColor: "rgba(51, 153, 204, 0.28)",
    },
    progress: 0.25,
    duration: 2000,
  },
  {
    orb: {
      stage: LoadingStage.ANALYZING,
      gradient: "from-cyan-400 to-scholar-blue",
      glowColor: "rgba(34, 211, 238, 0.26)",
    },
    indicator: {
      stage: LoadingStage.ANALYZING,
      labelKey: LoadingStage.ANALYZING,
      gradient: "from-cyan-500 to-scholar-blue-dark",
    },
    card: {
      shimmerOpacity: 0.08,
      auroraEnabled: false,
      floatEnabled: false,
      glowColor: "rgba(34, 211, 238, 0.26)",
    },
    progress: 0.5,
    duration: 2000,
  },
  {
    orb: {
      stage: LoadingStage.REMODELING,
      gradient: "from-emerald-400 to-teal-600",
      glowColor: "rgba(52, 211, 153, 0.26)",
    },
    indicator: {
      stage: LoadingStage.REMODELING,
      labelKey: LoadingStage.REMODELING,
      gradient: "from-emerald-500 to-teal-600",
    },
    card: {
      shimmerOpacity: 0.1,
      auroraEnabled: true,
      floatEnabled: false,
      glowColor: "rgba(52, 211, 153, 0.26)",
    },
    progress: 0.74,
    duration: 2000,
  },
  {
    orb: {
      stage: LoadingStage.CURATING,
      gradient: "from-amber-400 to-orange-500",
      glowColor: "rgba(245, 158, 11, 0.26)",
    },
    indicator: {
      stage: LoadingStage.CURATING,
      labelKey: LoadingStage.CURATING,
      gradient: "from-amber-500 to-orange-500",
    },
    card: {
      shimmerOpacity: 0.12,
      auroraEnabled: true,
      floatEnabled: true,
      glowColor: "rgba(245, 158, 11, 0.26)",
    },
    progress: 0.92,
    duration: 0,
  },
] as const;

export function useStageTimeline(isLoading: boolean) {
  const [stageIndex, setStageIndex] = useState(0);
  const [showLoadingUi, setShowLoadingUi] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isLoading) {
      const resetTimer = setTimeout(() => {
        setStageIndex(0);
        setShowLoadingUi(false);
      }, 0);

      return () => {
        clearTimeout(resetTimer);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };
    }

    let cancelled = false;
    const overlayTimer = setTimeout(() => {
      if (!cancelled) {
        setShowLoadingUi(true);
      }
    }, LOADING_OVERLAY_DELAY_MS);

    const scheduleNext = (idx: number) => {
      const config = STAGE_CONFIG[idx];
      if (!config || config.duration <= 0 || idx >= STAGE_CONFIG.length - 1) {
        return;
      }

      timeoutRef.current = setTimeout(() => {
        if (cancelled) return;
        setStageIndex(idx + 1);
        scheduleNext(idx + 1);
      }, config.duration);
    };

    scheduleNext(0);

    return () => {
      cancelled = true;
      clearTimeout(overlayTimer);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isLoading]);

  const currentStage = STAGE_CONFIG[stageIndex] ?? STAGE_CONFIG[0];

  return {
    stageIndex,
    currentStage,
    progress: currentStage.progress,
    showLoadingUi: isLoading && showLoadingUi,
  };
}
