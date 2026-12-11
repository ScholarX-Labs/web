"use client";

/**
 * Glassmorphism loading skeleton for the video player.
 * Shown while CDN token is being fetched. Zero CLS — matches player aspect ratio.
 */

import { cn } from "@/lib/utils";

interface VideoPlayerSkeletonProps {
  className?: string;
}

export function VideoPlayerSkeleton({ className }: VideoPlayerSkeletonProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-white/12 lg:rounded-3xl",
        className,
      )}
      style={{
        aspectRatio: "16 / 9",
        boxShadow:
          "0 40px 100px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)",
      }}
    >
      {/* Top edge glass highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* Dark glass background */}
      <div className="relative flex h-full w-full items-center justify-center bg-[#0C1324]/85 backdrop-blur-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[3rem] bg-[#3399cc]/10 blur-[72px]"
        />

        {/* Loading indicator */}
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="size-10 animate-spin rounded-full border-2 border-white/15 border-t-[#3399cc]" />
          <p className="text-xs font-medium tracking-wide text-slate-300">
            Loading video...
          </p>
        </div>
      </div>
    </div>
  );
}
