"use client";

import React from "react";
import { PlayCircle, Lock, CheckCircle2, BookOpen } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { DrawerContent } from "@/components/ui/drawer-sheet";
import { FloatingPanel } from "@/components/ui/glass-panel";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useUILayoutStore } from "@/store/ui-layout-store";
import {
  staggerContainer,
  staggerItem,
  sidebarFocusVariants,
} from "@/lib/motion-variants";
import type { LessonSummary } from "@/types/course.types";

interface LessonSidebarProps {
  courseSlug: string;
  currentLessonId: string;
  lessons: LessonSummary[];
  className?: string;
  /** Optional per-lesson watch percentage map: lessonId → 0-100 */
  progress?: Record<string, number>;
}

function parseDurationMinutes(raw?: string): number {
  if (!raw) return 0;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return 0;

  const colonMatch = trimmed.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (colonMatch) {
    if (colonMatch[3] !== undefined) {
      return Number(colonMatch[1]) * 60 + Number(colonMatch[2]);
    }
    return Number(colonMatch[1]) + Math.round(Number(colonMatch[2]) / 60);
  }

  let minutes = 0;
  const hoursMatch = trimmed.match(/(\d+)\s*h/);
  const minsMatch = trimmed.match(/(\d+)\s*m/);
  if (hoursMatch) minutes += Number(hoursMatch[1]) * 60;
  if (minsMatch) minutes += Number(minsMatch[1]);
  if (minutes > 0) return minutes;

  const plainNumber = trimmed.match(/^(\d+)$/);
  return plainNumber ? Number(plainNumber[1]) : 0;
}

function formatTotalDuration(lessons: LessonSummary[]): string {
  const totalMinutes = lessons.reduce(
    (sum, lesson) => sum + parseDurationMinutes(lesson.duration),
    0,
  );
  if (totalMinutes <= 0) {
    return `${lessons.length} ${lessons.length === 1 ? "lesson" : "lessons"}`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m total`;
  if (mins === 0) return `${hours}h total`;
  return `${hours}h ${mins}m total`;
}

const SidebarInner = React.memo(function SidebarInner({
  courseSlug,
  currentLessonId,
  lessons,
  progress,
}: Omit<LessonSidebarProps, "className">) {
  const { setDrawerOpen } = useUILayoutStore();
  const isClientCompleted = (id: string) => {
    const pct = progress?.[id] ?? 0;
    return pct >= 90;
  };
  const isEffectivelyCompleted = (l: LessonSummary) =>
    l.isCompleted || isClientCompleted(l.id);
  const completedCount = lessons.filter((l) => isEffectivelyCompleted(l)).length;
  const completionPct =
    lessons.length > 0 ? (completedCount / lessons.length) * 100 : 0;
  const totalDuration = formatTotalDuration(lessons);

  return (
    <div className="flex h-full flex-col gap-5 text-white">
      {/* Header Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl border border-[#3399cc]/30 bg-[#3399cc]/15">
              <BookOpen className="size-4 text-sky-300" aria-hidden="true" />
            </div>
            <div className="flex flex-col text-start">
              <h2 className="text-sm font-bold tracking-tight text-white">
                Curriculum
              </h2>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 tabular-nums">
                {totalDuration}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1">
            <span className="text-xs font-bold text-slate-200 tabular-nums">
              {completedCount}/{lessons.length}
            </span>
          </div>
        </div>

        {/* Course Progress Bar */}
        <div className="flex flex-col gap-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <motion.div
              className="h-full rounded-full bg-linear-to-r from-[#3399cc] to-[#5ec4f2]"
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      </div>

      {/* Lessons List */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Course Lessons
          </span>
          <div className="h-px flex-1 bg-white/[0.08]" aria-hidden="true" />
        </div>

        <motion.nav
          aria-label="Course curriculum"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="custom-scrollbar -me-1.5 flex max-h-[52vh] flex-col gap-2.5 overflow-y-auto pe-1.5 xl:max-h-[62vh]"
        >
          {lessons.map((lesson, index) => {
            const isCurrent = lesson.id === currentLessonId;
            const lessonProgress = progress?.[lesson.id] ?? 0;
            const lessonCompleted = isEffectivelyCompleted(lesson);
            const isInProgress =
              !lessonCompleted &&
              !lesson.isLocked &&
              lessonProgress > 0 &&
              lessonProgress < 100;

            return (
              <motion.div
                key={lesson.id}
                variants={staggerItem}
                className="relative overflow-hidden rounded-2xl"
              >
                <Link
                  href={
                    lesson.isLocked
                      ? "#"
                      : `/courses/${courseSlug}/lessons/${lesson.id}`
                  }
                  onClick={(event) => {
                    if (lesson.isLocked) {
                      event.preventDefault();
                      return;
                    }
                    setDrawerOpen(false);
                  }}
                  className={cn(
                    "group relative flex items-center gap-3.5 rounded-2xl border p-3.5 text-start transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3399cc]",
                    isCurrent
                      ? "border-[#3399cc]/45 bg-[#3399cc]/[0.12] text-white"
                      : lesson.isLocked
                        ? "cursor-not-allowed border-white/[0.05] bg-white/[0.02] text-slate-500 opacity-60"
                        : "border-white/[0.07] bg-white/[0.03] text-slate-300 hover:border-white/18 hover:bg-white/[0.07] hover:text-white",
                  )}
                  aria-current={isCurrent ? "page" : undefined}
                  aria-disabled={lesson.isLocked}
                >
                  {/* Crisp active indicator bar */}
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-2.5 start-0 w-[3px] rounded-full bg-[#3399cc]"
                    />
                  )}

                  <div className="relative z-10 flex w-full items-center gap-3.5">
                    {/* Status Indicator */}
                    <div
                      className={cn(
                        "relative flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-150",
                        isCurrent
                          ? "border-[#3399cc] bg-[#3399cc] text-white"
                          : lessonCompleted
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                            : "border-white/10 bg-white/[0.06] text-slate-300 group-hover:border-white/20 group-hover:text-white",
                      )}
                    >
                      {isInProgress && (
                        <ProgressRing
                          value={lessonProgress}
                          size={36}
                          strokeWidth={2.5}
                          className="absolute inset-0"
                        />
                      )}

                      {lesson.isLocked ? (
                        <Lock
                          className="size-4 opacity-70"
                          aria-hidden="true"
                        />
                      ) : lessonCompleted ? (
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      ) : (
                        <span className="text-[11px] font-bold tracking-tight tabular-nums">
                          {(index + 1).toString().padStart(2, "0")}
                        </span>
                      )}
                    </div>

                    {/* Text Content */}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span
                        className={cn(
                          "line-clamp-2 text-xs font-semibold leading-snug tracking-tight transition-colors",
                          isCurrent
                            ? "text-white"
                            : "text-slate-200 group-hover:text-white",
                        )}
                      >
                        {lesson.title}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 tabular-nums">
                          <PlayCircle className="size-3" aria-hidden="true" />
                          {lesson.duration}
                        </span>

                        {isInProgress && (
                          <span className="text-[11px] font-semibold text-sky-300 tabular-nums">
                            {Math.round(lessonProgress)}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Steady active dot */}
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full bg-sky-400"
                      />
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.nav>
      </div>
    </div>
  );
});

export const LessonSidebar = React.memo(function LessonSidebar({
  courseSlug,
  currentLessonId,
  lessons,
  className,
  progress,
}: LessonSidebarProps) {
  const { isDrawerOpen, isFocusMode } = useUILayoutStore();

  return (
    <>
      {/* Desktop Sidebar — FloatingPanel with Focus Mode transition */}
      <motion.div
        variants={sidebarFocusVariants}
        initial="visible"
        animate={isFocusMode ? "hidden" : "visible"}
        className={cn("flex-shrink-0 overflow-hidden lg:block", className)}
        style={{ "--sidebar-width": "380px" } as React.CSSProperties}
      >
        <FloatingPanel
          className={cn(
            "flex h-fit flex-col self-start border-white/10 bg-[#0C1324]/88 p-5 sm:p-6",
            className,
          )}
          style={{ borderRadius: "1.5rem" }}
        >
          <SidebarInner
            courseSlug={courseSlug}
            currentLessonId={currentLessonId}
            lessons={lessons}
            progress={progress}
          />
        </FloatingPanel>
      </motion.div>

      {/* Mobile Curriculum Drawer */}
      {isDrawerOpen && (
        <DrawerContent className="rounded-t-[32px] border-t border-white/12 bg-[#060A14]/96 p-6 backdrop-blur-[60px]">
          <div className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-white/20" />
          <SidebarInner
            courseSlug={courseSlug}
            currentLessonId={currentLessonId}
            lessons={lessons}
            progress={progress}
          />
        </DrawerContent>
      )}
    </>
  );
});
