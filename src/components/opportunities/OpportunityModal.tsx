"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useFlipAnimation } from "@/hooks/use-flip-animation";
import type { Opportunity } from "@/lib/opportunities/types";
import { cn } from "@/lib/utils";
import {
  OpportunityModalBody,
  OpportunityModalFooter,
  OpportunityModalMetadata,
  OpportunityModalQuickInfo,
  type RevealPropsFactory,
} from "./OpportunityModalSections";

interface OpportunityModalProps {
  opportunity: Opportunity;
  isOpen: boolean;
  originRect?: DOMRect | null;
  triggerElement?: HTMLElement | null;
  onApply?: () => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

export default function OpportunityModal({
  opportunity,
  isOpen,
  originRect,
  triggerElement,
  onApply,
  onClose,
}: OpportunityModalProps) {
  const t = useTranslations("opportunities.modal");
  const titleId = useId();
  const prefersReducedMotion = useReducedMotion();
  const { applyInverseFromRect, play, playReverse } = useFlipAnimation();

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const [flipComplete, setFlipComplete] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);

  // Preserve the smooth Card -> Sheet WAAPI FLIP morph
  useLayoutEffect(() => {
    if (!sheetRef.current || !isOpen) return;

    const element = sheetRef.current;

    if (prefersReducedMotion || !originRect) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFlipComplete(true);
      return;
    }

    let cancelled = false;
    applyInverseFromRect(element, originRect);

    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      void play(element, {
        duration: 500,
        easing: "cubic-bezier(0.32, 0.72, 0, 1)",
        onComplete: () => {
          if (!cancelled) {
            setFlipComplete(true);
          }
        },
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      element.style.transition = "";
      element.style.transform = "";
      element.style.transformOrigin = "";
      element.style.borderRadius = "";
      element.style.willChange = "auto";
    };
  }, [applyInverseFromRect, originRect, play, prefersReducedMotion, isOpen]);

  const restoreTriggerFocus = useCallback(() => {
    if (triggerElement && triggerElement.isConnected) {
      triggerElement.focus({ preventScroll: true });
    }
  }, [triggerElement]);

  const handleDismiss = useCallback(async () => {
    if (isDismissing) return;
    setIsDismissing(true);
    setFlipComplete(false);

    const element = sheetRef.current;
    if (element && originRect && !prefersReducedMotion) {
      await playReverse(element, originRect, {
        duration: 420,
        easing: "cubic-bezier(0.32, 0.72, 0, 1)",
      });
    }

    onClose();
    requestAnimationFrame(restoreTriggerFocus);
    setIsDismissing(false);
  }, [
    isDismissing,
    onClose,
    originRect,
    playReverse,
    prefersReducedMotion,
    restoreTriggerFocus,
  ]);

  useEffect(() => {
    if (!isOpen || !flipComplete) return;
    closeButtonRef.current?.focus({ preventScroll: true });
  }, [flipComplete, isOpen]);

  // Body scroll lock, focus trap, and Escape handling
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        void handleDismiss();
        return;
      }

      if (event.key === "Tab" && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === closeButtonRef.current);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey && (active === first || !sheetRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [handleDismiss, isOpen]);

  // GPU-only staggered section reveal (opacity + y, zero blur rasterization)
  const reveal: RevealPropsFactory = (index: number) => ({
    initial: false,
    animate: flipComplete
      ? { opacity: 1, y: 0 }
      : {
          opacity: 0,
          y: prefersReducedMotion ? 0 : 12,
        },
    transition: {
      duration: prefersReducedMotion ? 0.12 : 0.36,
      delay: prefersReducedMotion ? 0 : 0.04 + index * 0.04,
      ease: [0.32, 0.72, 0, 1] as const,
    },
  });

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-100 flex items-center justify-center overflow-hidden px-4 py-4 sm:px-6 sm:py-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.22 } }}
      exit={{ opacity: 0, transition: { duration: 0.16 } }}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("closeBackdrop")}
        className="absolute inset-0 cursor-default bg-slate-950/60 backdrop-blur-xl"
        onClick={handleDismiss}
      />

      <div
        ref={sheetRef}
        className={cn(
          "relative z-10 flex h-[85vh] max-h-[85vh] w-full max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-3xl border border-border/70 bg-card text-start shadow-[0_40px_120px_rgba(15,23,42,0.35)] sm:h-auto sm:max-w-2xl sm:rounded-[32px]",
        )}
      >
        {/* Header */}
        <motion.div
          {...reveal(0)}
          className="flex shrink-0 items-start justify-between gap-4 p-5 pb-3 sm:p-7 sm:pb-4"
        >
          <h2
            id={titleId}
            className="break-words pe-2 font-display text-xl font-extrabold leading-tight text-foreground sm:text-2xl md:text-3xl"
          >
            {opportunity.title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleDismiss}
            aria-label={t("close")}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </motion.div>

        {/* Scrollable Body */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-6 bg-gradient-to-b from-card to-transparent"
          />

          <div className="custom-scrollbar flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 pb-6 sm:gap-7 sm:px-7 sm:pb-8">
            <OpportunityModalQuickInfo opportunity={opportunity} reveal={reveal} />
            <OpportunityModalMetadata opportunity={opportunity} reveal={reveal} />
            <OpportunityModalBody opportunity={opportunity} reveal={reveal} />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-6 bg-gradient-to-t from-card to-transparent"
          />
        </div>

        {/* Footer */}
        <OpportunityModalFooter
          opportunity={opportunity}
          onApply={onApply}
          reveal={reveal}
        />
      </div>
    </motion.div>,
    document.body,
  );
}
