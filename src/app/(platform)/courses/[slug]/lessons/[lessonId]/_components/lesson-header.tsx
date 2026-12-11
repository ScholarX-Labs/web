"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, Share2, Tv2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ContextTooltip } from "@/components/ui/context-tooltip";
import { MobileCurriculumTrigger } from "./mobile-curriculum-trigger";
import { FocusToggleFloating } from "./focus-toggle-floating";
import { useUILayoutStore } from "@/store/ui-layout-store";
import { focusModeTransition } from "@/lib/motion-variants";
import { zIndex } from "@/lib/design-tokens";

interface LessonHeaderProps {
  slug: string;
  courseTitle?: string;
  lessonTitle: string;
  isCompleted?: boolean;
}

export function LessonHeader({
  slug,
  courseTitle,
  lessonTitle,
  isCompleted = false,
}: LessonHeaderProps) {
  const [copied, setCopied] = useState(false);
  const { isFocusMode } = useUILayoutStore();
  const router = useRouter();

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: `Lesson: ${lessonTitle}`, url });
        return;
      }
    } catch {
      // Sharing failed or was cancelled
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write failed
    }
  }, [lessonTitle]);

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={isFocusMode ? "hidden" : "visible"}
      variants={focusModeTransition}
      className={cn(
        "sticky top-4 z-50 mx-auto flex w-[95%] max-w-[1400px] items-center justify-between gap-4 rounded-[2rem] border border-white/12 bg-[#0B1222]/85 px-4 py-3 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-3xl sm:px-6",
        isFocusMode ? "pointer-events-none" : "pointer-events-auto",
      )}
      style={{ zIndex: zIndex.modal }}
    >
      {/* LEFT — Back navigation + breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <ContextTooltip content="Back to course">
          <button
            type="button"
            aria-label="Back to course"
            onClick={() => router.push(`/courses/${slug}`)}
            className="sx-btn flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.08] text-slate-200 transition-colors duration-200 hover:bg-white/[0.15] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
          >
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </ContextTooltip>

        {/* Divider + Breadcrumb */}
        <div className="hidden min-w-0 items-center gap-3 sm:flex">
          <div className="h-4 w-px bg-white/15" aria-hidden="true" />
          <div className="flex min-w-0 items-center gap-2">
            <Tv2 className="size-4 shrink-0 text-sky-400" aria-hidden="true" />
            {courseTitle ? (
              <>
                <span className="max-w-[180px] truncate text-xs font-medium text-slate-400 lg:max-w-[240px]">
                  {courseTitle}
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
              </>
            ) : null}
            <span className="max-w-[220px] truncate text-sm font-semibold text-slate-100 lg:max-w-[360px]">
              {lessonTitle}
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT — actions */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Mobile curriculum button */}
        <MobileCurriculumTrigger />

        {/* Focus Mode Toggle (Header Variant) */}
        <FocusToggleFloating variant="header" />

        {/* Share button */}
        <ContextTooltip content={copied ? "Copied!" : "Share lesson"}>
          <button
            type="button"
            aria-label="Share lesson"
            onClick={handleShare}
            className={cn(
              "sx-btn hidden min-h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.08] px-3.5 py-2 text-xs font-semibold transition-colors duration-200 hover:bg-white/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc] sm:inline-flex",
              copied ? "text-emerald-300" : "text-slate-200 hover:text-white",
            )}
          >
            {copied ? (
              <>
                <Check className="size-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 className="size-3.5" aria-hidden="true" />
                <span>Share</span>
              </>
            )}
          </button>
        </ContextTooltip>

        {/* Status badge */}
        {isCompleted ? (
          <div className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <Check className="size-3.5" aria-hidden="true" />
            <span>Completed</span>
          </div>
        ) : (
          <div className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-[#3399cc]/30 bg-[#3399cc]/15 px-3 py-1.5">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-sky-400"
            />
            <span className="text-xs font-semibold text-sky-200">
              In Progress
            </span>
          </div>
        )}
      </div>
    </motion.header>
  );
}
