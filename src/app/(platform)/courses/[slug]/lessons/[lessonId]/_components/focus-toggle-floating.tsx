"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUILayoutStore } from "@/store/ui-layout-store";
import { springApple, dockVariants } from "@/lib/motion-variants";
import { createPortal } from "react-dom";

interface FocusToggleFloatingProps {
  variant?: "header" | "floating";
}

/**
 * FocusToggleFloating — High-contrast midnight glass focus control.
 */
export function FocusToggleFloating({
  variant = "floating",
}: FocusToggleFloatingProps) {
  const { isFocusMode, toggleFocusMode } = useUILayoutStore();
  const [mounted, setMounted] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = React.useCallback(() => {
    setIsVisible(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (variant === "floating" && isFocusMode) {
      timeoutRef.current = setTimeout(() => setIsVisible(false), 3000);
    }
  }, [variant, isFocusMode]);

  React.useEffect(() => {
    setMounted(true);
    resetTimer();

    if (variant === "floating" && isFocusMode) {
      window.addEventListener("mousemove", resetTimer);
      window.addEventListener("keydown", resetTimer);
      window.addEventListener("touchstart", resetTimer);
    }

    return () => {
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("touchstart", resetTimer);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [variant, isFocusMode, resetTimer]);

  if (!mounted) return null;

  const content = (
    <motion.div
      layoutId={`focus-toggle-${variant}`}
      initial="hidden"
      animate={
        isVisible
          ? "visible"
          : { opacity: 0, y: 20, scale: 0.95, pointerEvents: "none" }
      }
      exit="exit"
      variants={dockVariants}
      className={cn(
        "z-[60]",
        variant === "floating"
          ? "fixed bottom-10 left-1/2 -translate-x-1/2"
          : "relative",
      )}
    >
      <button
        type="button"
        aria-pressed={isFocusMode}
        onClick={toggleFocusMode}
        className={cn(
          "sx-btn group relative flex items-center gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]",
          variant === "floating"
            ? "min-h-11 rounded-[2rem] border border-[#3399cc]/40 bg-[#0C1324]/92 px-6 py-3 text-sky-200 shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl hover:border-[#3399cc]/70 hover:text-white"
            : "min-h-10 rounded-xl border border-white/12 bg-white/[0.08] px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/[0.15] hover:text-white",
        )}
      >
        {variant === "floating" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
        )}

        <div className="relative flex items-center gap-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={isFocusMode ? "exit" : "focus"}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={springApple}
            >
              {isFocusMode ? (
                <EyeOff
                  className={cn(
                    variant === "floating" ? "size-4" : "size-3.5",
                  )}
                  aria-hidden="true"
                />
              ) : (
                <Eye
                  className={cn(
                    variant === "floating" ? "size-4" : "size-3.5",
                  )}
                  aria-hidden="true"
                />
              )}
            </motion.div>
          </AnimatePresence>

          <span
            className={cn(
              "font-semibold tracking-tight",
              variant === "floating" ? "text-sm" : "text-xs",
            )}
          >
            {isFocusMode ? "Exit Focus" : "Focus Mode"}
          </span>
        </div>
      </button>
    </motion.div>
  );

  return variant === "floating" ? createPortal(content, document.body) : content;
}
