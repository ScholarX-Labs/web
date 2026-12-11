"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Play, X } from "lucide-react";
import { fadeSlideUp } from "@/lib/motion-variants";
import { zIndex } from "@/lib/design-tokens";
import { useEffect, useState } from "react";

interface ResumePromptBannerProps {
  /** Resume position in seconds */
  resumePoint: number;
  onResume: (position: number) => void;
  onDismiss: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * ResumePromptBanner — Intelligent resume prompt when returning to a partially watched lesson.
 */
export function ResumePromptBanner({
  resumePoint,
  onResume,
  onDismiss,
}: ResumePromptBannerProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, 8000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const handleResume = () => {
    setVisible(false);
    setTimeout(() => onResume(resumePoint), 100);
  };

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(onDismiss, 300);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          variants={fadeSlideUp}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
          className="fixed bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/15 bg-[#0C1324]/95 px-5 py-3.5 text-white shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          style={{ zIndex: zIndex.toast }}
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#3399cc]/30 bg-[#3399cc]/15">
            <Play
              className="size-3.5 fill-sky-300 text-sky-300"
              aria-hidden="true"
            />
          </div>

          <div className="flex flex-col text-start">
            <span className="text-sm font-semibold text-white">
              Continue watching?
            </span>
            <span className="text-xs text-slate-300 tabular-nums">
              You left off at {formatTime(resumePoint)}
            </span>
          </div>

          <div className="ms-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleResume}
              aria-label={`Resume from ${formatTime(resumePoint)}`}
              className="sx-btn min-h-9 rounded-xl bg-[#3399cc] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2980b3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss resume prompt"
              className="sx-btn flex size-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.14] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
