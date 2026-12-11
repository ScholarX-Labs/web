"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, Plus, Trash2, StickyNote } from "lucide-react";
import { FloatingPanel } from "@/components/ui/glass-panel";
import { useUILayoutStore } from "@/store/ui-layout-store";
import { useNotes } from "@/hooks/use-notes";
import {
  springPanel,
  staggerContainer,
  staggerItem,
} from "@/lib/motion-variants";
import { zIndex } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

interface NotesPanelOverlayProps {
  lessonId?: string;
  courseSlug?: string;
}

/**
 * NotesPanelOverlay — Spring-animated slide-in notes panel.
 *
 * Desktop: Fixed right-side panel (380px wide).
 * Dismiss: X button, ESC key, or click outside.
 */
export function NotesPanelOverlay({
  lessonId = "lesson-current",
  courseSlug = "course-current",
}: NotesPanelOverlayProps) {
  const { setNotesOverlayOpen } = useUILayoutStore();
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

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotesOverlayOpen(false);
    },
    [setNotesOverlayOpen],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/45 backdrop-blur-sm"
        style={{ zIndex: zIndex.overlay - 1 }}
        onClick={() => setNotesOverlayOpen(false)}
      />

      {/* Panel */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="My Notes"
        variants={springPanel}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="fixed end-0 top-0 flex h-full w-full max-w-[380px] flex-col overflow-hidden"
        style={{ zIndex: zIndex.overlay }}
      >
        <FloatingPanel
          className="flex h-full w-full flex-col gap-0 rounded-none border-y-0 border-e-0 border-white/12 bg-[#0B1222]/96"
          style={{ zIndex: zIndex.overlay }}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl border border-[#3399cc]/30 bg-[#3399cc]/15">
                <StickyNote
                  className="size-4 text-sky-300"
                  aria-hidden="true"
                />
              </div>
              <div className="text-start">
                <h2 className="text-sm font-bold text-white">My Notes</h2>
                <span className="text-xs font-medium text-slate-400 tabular-nums">
                  {notes.length} {notes.length === 1 ? "note" : "notes"}
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close notes panel"
              onClick={() => setNotesOverlayOpen(false)}
              className="sx-btn flex size-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.14] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Add Note Input */}
          <div className="shrink-0 border-b border-white/[0.08] px-6 py-4">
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
                placeholder="Type a note… (⌘ + Enter to save)"
                aria-label="Write a note"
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
                  aria-label="Save note"
                  className={cn(
                    "sx-btn inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
                    noteInput.trim()
                      ? "bg-[#3399cc] text-white hover:bg-[#2980b3]"
                      : "cursor-not-allowed bg-white/[0.06] text-slate-500",
                  )}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* Notes List */}
          <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-4">
            {notes.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center">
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
                    Start typing to capture your thoughts
                  </span>
                </div>
              </div>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-2.5"
              >
                <AnimatePresence initial={false}>
                  {notes.map((note) => (
                    <motion.div
                      key={note.id}
                      variants={staggerItem}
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
                            aria-label="Edit note"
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
                                <Trash2
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </FloatingPanel>
      </motion.div>
    </>
  );
}
