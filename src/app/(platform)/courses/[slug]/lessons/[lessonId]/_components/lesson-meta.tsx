"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Clock,
  Bookmark,
  MoreHorizontal,
  Check,
  Link2,
  Flag,
  NotebookPen,
  Gauge,
  Plus,
  ListChecks,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LessonTabs } from "./lesson-tabs";
import { ResumePromptBanner } from "./resume-prompt-banner";
import { ContextTooltip } from "@/components/ui/context-tooltip";
import { useUILayoutStore } from "@/store/ui-layout-store";
import {
  staggerContainer,
  staggerItem,
  scaleFade,
  metaFocusVariants,
} from "@/lib/motion-variants";
import { zIndex } from "@/lib/design-tokens";
import type { LearnerLessonResourceViewModel } from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";

interface LessonMetaProps {
  lessonId: string;
  title: string;
  description?: string;
  content?: string;
  lessonIndex: number;
  totalLessons: number;
  courseSlug: string;
  prevLessonId?: string;
  prevLessonTitle?: string;
  nextLessonId?: string;
  nextLessonTitle?: string;
  duration?: string;
  resumePoint?: number | null;
  onResume?: (position: number) => void;
  isCompleted?: boolean;
  hasTasks?: boolean;
  tasksCompleted?: boolean;
  onOpenTasks?: () => void;
  resources?: LearnerLessonResourceViewModel[];
}

// ── Inline Toast ───────────────────────────────────────────────────────────────
function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#0C1324]/95 px-4 py-2.5 text-sm font-medium text-white shadow-xl backdrop-blur-xl"
          style={{ zIndex: zIndex.toast }}
        >
          <Check className="size-4 text-emerald-400" aria-hidden="true" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── More Options Dropdown ──────────────────────────────────────────────────────
interface DropdownItem {
  icon: React.ReactNode;
  label: string;
  description: string;
  onClick: () => void;
  danger?: boolean;
}

function MoreOptionsDropdown({
  open,
  onClose,
  items,
}: {
  open: boolean;
  onClose: () => void;
  items: DropdownItem[];
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <div
            className="fixed inset-0"
            style={{ zIndex: zIndex.modal - 1 }}
            onClick={onClose}
          />
          <motion.div
            role="menu"
            variants={scaleFade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute end-0 top-12 w-64 overflow-hidden rounded-2xl border border-white/12 bg-[#0C1324]/95 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
            style={{ zIndex: zIndex.modal }}
          >
            <div className="flex flex-col gap-0.5 p-1.5">
              {items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    item.onClick();
                    onClose();
                  }}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
                    item.danger
                      ? "text-red-300 hover:bg-red-500/12 hover:text-red-200"
                      : "text-slate-200 hover:bg-white/[0.08] hover:text-white",
                  )}
                >
                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                      item.danger
                        ? "bg-red-500/12"
                        : "bg-white/[0.06] group-hover:bg-white/[0.12]",
                    )}
                  >
                    {item.icon}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">{item.label}</span>
                    <span className="text-[11px] text-slate-400">
                      {item.description}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function LessonMeta({
  lessonId,
  title,
  description,
  content,
  lessonIndex,
  totalLessons,
  courseSlug,
  prevLessonId,
  prevLessonTitle,
  nextLessonId,
  nextLessonTitle,
  duration = "18 min",
  resumePoint,
  onResume,
  isCompleted = false,
  hasTasks = false,
  tasksCompleted = false,
  onOpenTasks,
  resources = [],
}: LessonMetaProps) {
  const idx = Number(lessonIndex) || 0;
  const total = Number(totalLessons) || 1;
  const progress = Math.min(100, Math.max(0, (idx / total) * 100));
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "" });
  const timerRef = useRef<number | null>(null);
  const [activeTabOverride, setActiveTabOverride] = useState<
    "notes" | undefined
  >(undefined);
  const [showResumePrompt, setShowResumePrompt] = useState(!!resumePoint);
  const { setNotesOverlayOpen, isFocusMode } = useUILayoutStore();

  const showToast = useCallback((message: string) => {
    setToast({ visible: true, message });
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToast((t) => ({ ...t, visible: false }));
      timerRef.current = null;
    }, 2500);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const prevResumePoint = useRef(resumePoint);
  useEffect(() => {
    if (
      resumePoint != null &&
      resumePoint !== prevResumePoint.current &&
      !showResumePrompt
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowResumePrompt(true);
      prevResumePoint.current = resumePoint;
    }
  }, [resumePoint, showResumePrompt]);

  const handleBookmark = useCallback(() => {
    setIsBookmarked((prev) => {
      const next = !prev;
      showToast(next ? "Lesson bookmarked" : "Bookmark removed");
      return next;
    });
  }, [showToast]);

  const moreOptions: DropdownItem[] = [
    {
      icon: <Gauge className="size-3.5" aria-hidden="true" />,
      label: "Playback Speed",
      description: "Adjust video playback rate",
      onClick: () => showToast("Use the player controls for speed"),
    },
    {
      icon: <NotebookPen className="size-3.5" aria-hidden="true" />,
      label: "Take Notes",
      description: "Open note-taking panel",
      onClick: () => setNotesOverlayOpen(true),
    },
    {
      icon: <Link2 className="size-3.5" aria-hidden="true" />,
      label: "Copy Link",
      description: "Copy lesson URL to clipboard",
      onClick: async () => {
        try {
          if (typeof navigator?.clipboard?.writeText === "function") {
            await navigator.clipboard.writeText(window.location.href);
            showToast("Link copied to clipboard");
          } else {
            showToast("Copy not supported on this device");
          }
        } catch {
          showToast("Failed to copy link");
        }
      },
    },
    {
      icon: <Flag className="size-3.5" aria-hidden="true" />,
      label: "Report Issue",
      description: "Flag a problem with this lesson",
      onClick: () => showToast("Report submitted — thank you!"),
      danger: true,
    },
  ];

  return (
    <>
      <Toast visible={toast.visible} message={toast.message} />

      {/* Resume Prompt Banner */}
      {showResumePrompt && resumePoint != null && (
        <ResumePromptBanner
          resumePoint={resumePoint}
          onResume={(pos) => {
            onResume?.(pos);
            setShowResumePrompt(false);
          }}
          onDismiss={() => setShowResumePrompt(false)}
        />
      )}

      <motion.div
        variants={metaFocusVariants}
        animate={isFocusMode ? "hidden" : "visible"}
        className="flex flex-col gap-8"
      >
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-5"
        >
          {/* ─── PROGRESS BAR ─── */}
          <motion.div variants={staggerItem} className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Course Progress
              </span>
              <span className="text-xs font-semibold text-sky-300 tabular-nums">
                {idx} of {total} lessons
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                className="h-full rounded-full bg-linear-to-r from-[#3399cc] to-[#5ec4f2]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{
                  duration: 0.7,
                  ease: [0.22, 1, 0.36, 1],
                  delay: 0.1,
                }}
              />
            </div>
          </motion.div>

          {/* ─── LESSON TITLE + ACTIONS ─── */}
          <motion.div
            variants={staggerItem}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start sm:gap-6"
          >
            <div className="flex flex-col gap-3 text-start">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex size-6 items-center justify-center rounded-full border border-[#3399cc]/40 bg-[#3399cc]/15">
                  <BookOpen
                    className="size-3 text-sky-300"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
                  Lesson {idx}
                </span>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-300">
                    <Check className="size-3" aria-hidden="true" />
                    <span>Completed</span>
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight leading-[1.15] text-white sm:text-3xl lg:text-[2.25rem]">
                {title}
              </h1>
            </div>

            {/* Action Buttons — Tactile Dark Glass Controls */}
            <div className="flex shrink-0 items-center gap-2">
              <ContextTooltip content={isBookmarked ? "Saved" : "Save Lesson"}>
                <button
                  type="button"
                  aria-label={isBookmarked ? "Remove bookmark" : "Save lesson"}
                  aria-pressed={isBookmarked}
                  onClick={handleBookmark}
                  className={cn(
                    "sx-btn flex size-11 items-center justify-center rounded-2xl border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
                    isBookmarked
                      ? "border-[#3399cc] bg-[#3399cc] text-white"
                      : "border-white/12 bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white",
                  )}
                >
                  <Bookmark
                    className={cn("size-4", isBookmarked && "fill-current")}
                    aria-hidden="true"
                  />
                </button>
              </ContextTooltip>

              <ContextTooltip content="Quick Note">
                <button
                  type="button"
                  aria-label="Open quick note"
                  onClick={() => setNotesOverlayOpen(true)}
                  className="sx-btn flex size-11 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.06] text-slate-300 transition-colors duration-200 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </ContextTooltip>

              {hasTasks && (
                <ContextTooltip content="Lesson Tasks">
                  <button
                    type="button"
                    aria-label={
                      tasksCompleted
                        ? "View completed lesson tasks"
                        : "Open lesson tasks"
                    }
                    onClick={() => onOpenTasks?.()}
                    className={cn(
                      "sx-btn relative flex size-11 items-center justify-center rounded-2xl border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
                      tasksCompleted
                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20"
                        : "border-[#3399cc] bg-[#3399cc] text-white hover:bg-[#2980b3]",
                    )}
                  >
                    {tasksCompleted ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <ListChecks className="size-4" aria-hidden="true" />
                    )}
                    {!tasksCompleted && (
                      <span
                        aria-hidden="true"
                        className="absolute -end-1 -top-1 size-2.5 rounded-full border-2 border-[#060A14] bg-[#ff6a3a]"
                      />
                    )}
                  </button>
                </ContextTooltip>
              )}

              <ContextTooltip content="More Options">
                <div className="relative">
                  <button
                    type="button"
                    aria-label="More lesson options"
                    aria-expanded={showMoreOptions}
                    aria-haspopup="menu"
                    onClick={() => setShowMoreOptions((v) => !v)}
                    className={cn(
                      "sx-btn flex size-11 items-center justify-center rounded-2xl border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
                      showMoreOptions
                        ? "border-white/25 bg-white/15 text-white"
                        : "border-white/12 bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white",
                    )}
                  >
                    <MoreHorizontal className="size-4" aria-hidden="true" />
                  </button>
                  <MoreOptionsDropdown
                    open={showMoreOptions}
                    onClose={() => setShowMoreOptions(false)}
                    items={moreOptions}
                  />
                </div>
              </ContextTooltip>
            </div>
          </motion.div>

          {/* ─── Stats Strip ─── */}
          <motion.div
            variants={staggerItem}
            className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300"
          >
            <div className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-slate-400" aria-hidden="true" />
              <span className="tabular-nums">{duration}</span>
            </div>
            <span className="size-1 rounded-full bg-white/20" aria-hidden="true" />
            <div className="inline-flex items-center gap-2 text-slate-300">
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  isCompleted ? "bg-emerald-400" : "bg-[#3399cc]",
                )}
              />
              <span>{isCompleted ? "Completed" : "Self-Paced"}</span>
            </div>
          </motion.div>

          {/* ─── TABS ─── */}
          <motion.div variants={staggerItem} className="mt-2">
            <LessonTabs
              lessonId={lessonId}
              courseSlug={courseSlug}
              description={description}
              content={content}
              resources={resources}
              initialTab={activeTabOverride}
              onTabChange={() => setActiveTabOverride(undefined)}
            />
          </motion.div>

          {/* ─── PREV / NEXT NAVIGATION ─── */}
          <motion.div
            variants={staggerItem}
            className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            {prevLessonId ? (
              <Link
                href={`/courses/${courseSlug}/lessons/${prevLessonId}`}
                className="sx-card-lift group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-start hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-300 transition-transform duration-150 group-hover:-translate-x-[3px] group-hover:text-white rtl:rotate-180 rtl:group-hover:translate-x-[3px]">
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Previous
                  </span>
                  <span className="truncate text-sm font-semibold text-slate-200 group-hover:text-white">
                    {prevLessonTitle ?? "Back"}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextLessonId && (
              <Link
                href={`/courses/${courseSlug}/lessons/${nextLessonId}`}
                className="sx-card-lift group relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#3399cc]/35 bg-[#0E1A30] p-5 text-end hover:border-[#3399cc]/60 hover:bg-[#12223E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
              >
                <div className="flex min-w-0 flex-1 flex-col items-end">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-300">
                    Next Up
                  </span>
                  <span className="max-w-full truncate text-sm font-semibold text-white">
                    {nextLessonTitle ?? "Continue"}
                  </span>
                </div>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#3399cc] text-white transition-transform duration-150 group-hover:translate-x-[3px] group-hover:bg-[#2980b3] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]">
                  <ChevronRight className="size-5" aria-hidden="true" />
                </div>
              </Link>
            )}
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
}
