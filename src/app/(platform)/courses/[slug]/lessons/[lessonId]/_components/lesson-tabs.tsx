"use client";

import { useState, useEffect, useRef, useCallback, startTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  NotebookPen,
  FolderOpen,
  Plus,
  Trash2,
  Clock,
  StickyNote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotes } from "@/hooks/use-notes";
import { useUILayoutStore } from "@/store/ui-layout-store";
import type { LearnerLessonResourceViewModel } from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";

interface LessonTabsProps {
  lessonId: string;
  courseSlug: string;
  description?: string;
  content?: string;
  resources?: LearnerLessonResourceViewModel[];
  initialTab?: TabId;
  onTabChange?: () => void;
}

type TabId = "overview" | "notes" | "resources";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: "overview",
    label: "Overview",
    icon: <BookOpen className="size-3.5" aria-hidden="true" />,
  },
  {
    id: "notes",
    label: "Notes",
    icon: <NotebookPen className="size-3.5" aria-hidden="true" />,
  },
  {
    id: "resources",
    label: "Resources",
    icon: <FolderOpen className="size-3.5" aria-hidden="true" />,
  },
];

export function LessonTabs({
  lessonId,
  courseSlug,
  description,
  content,
  resources = [],
  initialTab,
  onTabChange,
}: LessonTabsProps) {
  const hasResources = resources.length > 0;
  const visibleTabs = hasResources
    ? TABS
    : TABS.filter((tab) => tab.id !== "resources");
  const safeInitialTab: TabId =
    initialTab === "resources" && !hasResources ? "overview" : (initialTab ?? "overview");

  const [activeTab, setActiveTab] = useState<TabId>(safeInitialTab);
  const resolvedActiveTab: TabId =
    !hasResources && activeTab === "resources" ? "overview" : activeTab;

  // SRP: All notes CRUD logic delegated to useNotes hook
  const {
    notes,
    noteInput,
    setNoteInput,
    editingId,
    editText,
    setEditText,
    textareaRef,
    handleAddNote,
    handleDeleteNote,
    handleSaveEdit,
    startEdit,
    cancelEdit,
  } = useNotes({ lessonId, courseSlug });

  const { setResourcesSheetOpen } = useUILayoutStore();

  const handleTabClick = useCallback(
    (tab: TabId) => {
      if (tab === "resources" && !hasResources) return;
      setActiveTab(tab);
      if (tab === "resources") {
        setResourcesSheetOpen(true);
      }
      onTabChange?.();
    },
    [hasResources, setResourcesSheetOpen, onTabChange],
  );

  const seenInitialTabRef = useRef(initialTab);
  useEffect(() => {
    if (initialTab && initialTab !== seenInitialTabRef.current) {
      seenInitialTabRef.current = initialTab;
      if (initialTab === "resources" && !hasResources) return;
      startTransition(() => {
        setActiveTab(initialTab);
      });
      if (initialTab === "resources") {
        setResourcesSheetOpen(true);
      }
      onTabChange?.();
    }
  }, [hasResources, initialTab, onTabChange, setResourcesSheetOpen]);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0C1324]/75 backdrop-blur-sm">
      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Lesson sections"
        className="flex items-center gap-1 border-b border-white/[0.08] bg-white/[0.02] p-1.5"
      >
        {visibleTabs.map((tab) => {
          const isSelected = resolvedActiveTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`lesson-tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`lesson-tabpanel-${tab.id}`}
              onClick={() => handleTabClick(tab.id)}
              className={cn(
                "relative flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
                isSelected
                  ? "text-white"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100",
              )}
            >
              {isSelected && (
                <motion.div
                  layoutId="tab-bg"
                  className="absolute inset-0 rounded-xl border border-[#3399cc]/35 bg-[#3399cc]/18"
                  transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {tab.icon}
                <span>{tab.label}</span>
                {tab.id === "notes" && notes.length > 0 && (
                  <span className="ms-0.5 flex h-4 min-w-[18px] items-center justify-center rounded-full bg-[#3399cc]/30 px-1 text-[10px] font-bold text-sky-200 tabular-nums">
                    {notes.length}
                  </span>
                )}
                {tab.id === "resources" && hasResources && (
                  <span className="ms-0.5 flex h-4 min-w-[18px] items-center justify-center rounded-full bg-[#3399cc]/30 px-1 text-[10px] font-bold text-sky-200 tabular-nums">
                    {resources.length}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-6">
        <AnimatePresence mode="wait">
          {/* ── OVERVIEW ── */}
          {resolvedActiveTab === "overview" && (
            <motion.div
              key="overview"
              role="tabpanel"
              id="lesson-tabpanel-overview"
              aria-labelledby="lesson-tab-overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
              className="space-y-4 text-sm leading-relaxed text-slate-200"
            >
              {description ? (
                <div className="whitespace-pre-line font-normal text-slate-200">
                  {description}
                </div>
              ) : (
                <p>
                  In this session, you will explore strategic frameworks and
                  proven techniques designed to optimize your scholarship
                  applications, academic credentials, and interview readiness.
                </p>
              )}

              {content && (
                <div className="whitespace-pre-line border-t border-white/[0.08] pt-4 text-sm leading-relaxed text-slate-300">
                  {content}
                </div>
              )}

              <p className="pt-1 text-xs text-slate-400">
                {hasResources
                  ? "Review the accompanying materials in Resources and check lesson tasks to track your milestones."
                  : "Check the lesson tasks to track your application milestones."}
              </p>
            </motion.div>
          )}

          {/* ── NOTES ── */}
          {resolvedActiveTab === "notes" && (
            <motion.div
              key="notes"
              role="tabpanel"
              id="lesson-tabpanel-notes"
              aria-labelledby="lesson-tab-notes"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
              className="flex flex-col gap-4"
            >
              {/* Input Area */}
              <div className="flex flex-col gap-2 overflow-hidden rounded-xl border border-white/12 bg-white/[0.04] transition-colors duration-200 focus-within:border-[#3399cc]/60 focus-within:bg-[#3399cc]/[0.06]">
                <textarea
                  ref={textareaRef}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      handleAddNote();
                    }
                  }}
                  placeholder="Type your note here… (⌘ + Enter to save)"
                  aria-label="Write a lesson note"
                  rows={3}
                  className="w-full resize-none bg-transparent p-4 text-sm leading-relaxed text-white placeholder:text-slate-400 outline-none"
                />
                <div className="flex items-center justify-between px-4 pb-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 tabular-nums">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {new Date().toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={handleAddNote}
                    disabled={!noteInput.trim()}
                    className={cn(
                      "sx-btn inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
                      noteInput.trim()
                        ? "bg-[#3399cc] text-white hover:bg-[#2980b3]"
                        : "cursor-not-allowed bg-white/[0.06] text-slate-500",
                    )}
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    <span>Add Note</span>
                  </button>
                </div>
              </div>

              {/* Notes List */}
              {notes.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center">
                  <div className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                    <StickyNote
                      className="size-5 text-slate-400"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-semibold text-slate-200">
                      No notes yet
                    </span>
                    <span className="text-xs text-slate-400">
                      Notes you add will be saved here
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <AnimatePresence initial={false}>
                    {notes.map((note) => (
                      <motion.div
                        key={note.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                        className="group flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-white/20"
                      >
                        {editingId === note.id ? (
                          <div className="flex flex-col gap-2">
                            <textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              autoFocus
                              rows={3}
                              aria-label="Edit lesson note"
                              className="w-full resize-none rounded-lg border border-[#3399cc]/40 bg-white/[0.06] p-3 text-sm leading-relaxed text-white outline-none focus:border-[#3399cc]"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(note.id)}
                                className="rounded-lg bg-[#3399cc]/25 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-[#3399cc]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(note)}
                              aria-label={`Edit note ${note.id}`}
                              className="w-full cursor-pointer text-start text-sm leading-relaxed text-slate-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
                            >
                              {note.text}
                            </button>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 tabular-nums">
                                <Clock className="size-3" aria-hidden="true" />
                                {note.timestamp} ·{" "}
                                {new Date(note.createdAt).toLocaleDateString(
                                  "en-US",
                                  { month: "short", day: "numeric" },
                                )}
                              </div>
                              <div className="flex gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteNote(note.id)}
                                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-500/15 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
                                  aria-label="Delete note"
                                >
                                  <Trash2 className="size-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}

          {/* ── RESOURCES ── */}
          {resolvedActiveTab === "resources" && hasResources && (
            <motion.div
              key="resources"
              role="tabpanel"
              id="lesson-tabpanel-resources"
              aria-labelledby="lesson-tab-resources"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
              className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3 text-start">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#3399cc]/30 bg-[#3399cc]/15 text-sky-300">
                  <FolderOpen className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Lesson Materials &amp; Downloads
                  </p>
                  <p className="text-xs text-slate-400">
                    Access slide decks, worksheets, and reference links in the
                    resources drawer.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResourcesSheetOpen(true)}
                className="sx-btn inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-[#3399cc] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2980b3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
              >
                <FolderOpen className="size-3.5" aria-hidden="true" />
                <span>Open Resources</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
