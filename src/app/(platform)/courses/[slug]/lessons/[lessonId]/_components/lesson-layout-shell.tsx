"use client";

import React, { useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { Drawer } from "@/components/ui/drawer-sheet";
import { useUILayoutStore } from "@/store/ui-layout-store";
import { useFocusMode } from "@/hooks/use-focus-mode";
import { NotesPanelOverlay } from "./notes-panel-overlay";
import { FocusToggleFloating } from "./focus-toggle-floating";

interface LessonLayoutShellProps {
  children: React.ReactNode;
  lessonKey?: string;
  lessonId?: string;
  courseSlug?: string;
}

export function LessonLayoutShell({
  children,
  lessonKey,
  lessonId,
  courseSlug,
}: LessonLayoutShellProps) {
  const { isDrawerOpen, setDrawerOpen, isFocusMode, isNotesOverlayOpen } = useUILayoutStore();
  const [mounted] = useState(() => true);

  // Wire fullscreen → auto Focus Mode
  useFocusMode();

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative -mt-16 min-h-[100dvh] w-full overflow-x-hidden bg-[#060A14] pt-4 selection:bg-[#3399cc]/30 sm:pt-5 lg:-mt-[72px]"
      >
        {/* Theater Dimmer Overlay — Activated in Focus Mode */}
        <AnimatePresence>
          {isFocusMode && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
            />
          )}
        </AnimatePresence>

        <LayoutGroup>
          {mounted ? (
            <Drawer
              open={isDrawerOpen}
              onOpenChange={setDrawerOpen}
              shouldScaleBackground
            >
              {/* Lesson-to-lesson directional transition wrapper */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={lessonKey}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                  className="relative flex min-h-[100dvh] flex-col"
                >
                  {children}
                </motion.div>
              </AnimatePresence>

              {/* Overlay Layers */}
              <AnimatePresence>
                {isNotesOverlayOpen && (
                  <NotesPanelOverlay
                    lessonId={lessonId}
                    courseSlug={courseSlug}
                  />
                )}
              </AnimatePresence>
            </Drawer>
          ) : (
            children
          )}
        </LayoutGroup>

        {/* Floating Glass Focus Toggle (Dock) — Appears only in Focus Mode */}
        <AnimatePresence>
          {isFocusMode && <FocusToggleFloating variant="floating" />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
