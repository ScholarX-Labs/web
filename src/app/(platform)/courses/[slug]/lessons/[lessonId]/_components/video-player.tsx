"use client";

import React, { useRef } from "react";
import {
  MediaPlayer,
  MediaProvider,
  isYouTubeProvider,
  type MediaPlayerInstance,
  type PlayerSrc,
} from "@vidstack/react";
import {
  defaultLayoutIcons,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";

import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";

import { cn } from "@/lib/utils";
import { HeatmapTimeline } from "./heatmap-timeline";
import { motion } from "framer-motion";
import { springApple } from "@/lib/motion-variants";

import { useUILayoutStore } from "@/store/ui-layout-store";

interface VideoPlayerProps {
  title: string;
  src: string;
  thumbnails?: string;
  className?: string;
  /** From useLessonProgress */
  heatmapBuckets?: number[];
  onTimeUpdate?: (currentTime: number) => void;
  onPause?: (currentTime: number) => void;
  onSeeked?: (from: number, to: number) => void;
  onEnded?: () => void;
  onDurationChange?: (duration: number) => void;
  /** Called when a Bunny CDN token expires (403 from HLS). Trigger token refresh. */
  onTokenExpired?: () => void;
}

const getNumericDetail = (event: unknown): number | null => {
  if (typeof event === "number") return event;
  if (typeof event !== "object" || event === null) return null;

  const detail = "detail" in event ? event.detail : event;
  if (typeof detail === "number") return detail;

  return null;
};

const getCurrentTime = (event: unknown): number | null => {
  if (typeof event === "number") return event;
  if (typeof event !== "object" || event === null) return null;

  const detail = "detail" in event ? event.detail : event;
  if (
    typeof detail === "object" &&
    detail !== null &&
    "currentTime" in detail
  ) {
    const currentTime = (detail as { currentTime?: unknown }).currentTime;
    return typeof currentTime === "number" ? currentTime : null;
  }

  return null;
};

const toPlayerSrc = (src: string): PlayerSrc => {
  if (/youtube\.com|youtu\.be/i.test(src)) {
    return { src, type: "video/youtube" };
  }

  if (/b-cdn\.net|\.m3u8/i.test(src)) {
    return { src, type: "application/x-mpegurl" };
  }

  return src;
};

export const VideoPlayer = React.forwardRef<MediaPlayerInstance, VideoPlayerProps>(
  ({
    title,
    src,
    thumbnails,
    className,
    heatmapBuckets,
    onTimeUpdate,
    onPause,
    onSeeked,
    onEnded,
    onDurationChange,
    onTokenExpired,
  }, ref) => {
    const seekFromRef = useRef<number>(0);
    const { isFocusMode } = useUILayoutStore();
    
    // CRITICAL FIX: Memoize playerSrc to prevent Vidstack from continuously remounting/destroying
    // the provider on every React render. Changing object identity on the `src` prop causes
    // internal race conditions throwing `this.$state[prop2] is not a function`.
    const playerSrc = React.useMemo(() => toPlayerSrc(src), [src]);

    return (
      <div className="group relative w-full">
        {/* Calm Atmospheric Brand Glow (Zero Violet, Zero Continuous Pulse) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-5 z-0 hidden transition-opacity duration-700 lg:block",
            isFocusMode ? "opacity-90" : "opacity-55",
          )}
        >
          <div className="absolute inset-0 rounded-[3rem] bg-[#3399cc]/14 blur-[72px]" />
        </div>

        {/* Floor Reflection Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 inset-x-8 z-0 h-20 rounded-[50%] bg-[#3399cc]/10 blur-[40px]"
        />
        <motion.div
          animate={{
            scale: 1,
            y: 0,
            zIndex: isFocusMode ? 45 : 10,
          }}
          transition={springApple}
          className={cn(
            "relative aspect-video w-full transition-shadow duration-500",
            isFocusMode ? "overflow-visible" : "w-full overflow-hidden",
            "rounded-2xl lg:rounded-3xl",
            "border border-white/12",
            "shadow-2xl",
            className,
          )}
          style={isFocusMode ? {
            width: "min(calc(100vw - 80px), calc((100vh - 120px) * (16 / 9)))",
            height: "auto",
            aspectRatio: "16 / 9",
            margin: "auto",
            boxShadow: "0 40px 100px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)",
          } : {
            aspectRatio: "16 / 9",
            boxShadow: "0 40px 100px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)",
          }}
        >
          {/* Inner glass light reflection (Apple-style top edge highlight) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent z-20" />

        <MediaPlayer
          ref={ref}
          title={title}
          src={playerSrc}
          playsInline
          className="w-full aspect-video"
          onProviderSetup={(provider) => {
            if (isYouTubeProvider(provider)) {
              provider.cookies = true;
            }
          }}
          onTimeUpdate={(event) => {
            const currentTime = getCurrentTime(event);
            if (currentTime !== null) onTimeUpdate?.(currentTime);
          }}
          onPause={(event) => {
            let currentTime = getCurrentTime(event);
            // MediaPauseEvent doesn't contain currentTime in detail, fallback to ref
            if (currentTime === null && ref && typeof ref === "object" && ref.current) {
              currentTime = ref.current.currentTime;
            }
            if (currentTime !== null) onPause?.(currentTime);
          }}
          onSeeked={(event) => {
            const currentTime = getNumericDetail(event);
            if (currentTime !== null) {
              onSeeked?.(seekFromRef.current, currentTime);
            }
          }}
          onSeeking={(event) => {
            const currentTime = getNumericDetail(event);
            if (currentTime !== null) {
              seekFromRef.current = currentTime;
            }
          }}
          onEnd={() => onEnded?.()}
          onDurationChange={(event) => {
            const duration = getNumericDetail(event);
            if (duration !== null) onDurationChange?.(duration);
          }}
          onError={(event) => {
            const detail = (event as { detail?: { code?: string; message?: string } })?.detail;
            if (
              detail?.code === "403" ||
              detail?.message?.includes("403")
            ) {
              onTokenExpired?.();
            }
          }}
        >
          <MediaProvider />
          <DefaultVideoLayout
            thumbnails={thumbnails}
            icons={defaultLayoutIcons}
          />
        </MediaPlayer>

        {/* Heatmap overlay — above video, below VidStack controls */}
        {heatmapBuckets && heatmapBuckets.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-2 pb-[52px]">
            <HeatmapTimeline buckets={heatmapBuckets} />
          </div>
        )}
      </motion.div>
    </div>
    );
  }
);

VideoPlayer.displayName = "VideoPlayer";
