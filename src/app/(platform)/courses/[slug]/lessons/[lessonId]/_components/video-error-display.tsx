"use client";

/**
 * Glassmorphism error card for video playback failures.
 * Accessible with role="alert" and optional retry button.
 */

import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoErrorDisplayProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function VideoErrorDisplay({
  message,
  onRetry,
  className,
}: VideoErrorDisplayProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-white/12 lg:rounded-3xl",
        className,
      )}
      style={{
        aspectRatio: "16 / 9",
        boxShadow: "0 40px 100px -20px rgba(0,0,0,0.8)",
      }}
      role="alert"
    >
      {/* Glass top-edge highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      <div className="flex h-full w-full items-center justify-center bg-[#0C1324]/90 backdrop-blur-sm">
        <div className="flex max-w-sm flex-col items-center gap-4 px-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-full border border-red-500/25 bg-red-500/12">
            <AlertCircle className="size-7 text-red-400" aria-hidden="true" />
          </div>

          <p className="text-sm leading-relaxed text-slate-200">{message}</p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              aria-label="Retry video playback"
              className="sx-btn inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
