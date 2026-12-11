"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { Check, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { SearchResult } from "@/lib/ai-search/types";
import { getOpportunityCategory } from "@/lib/ai-search/utils";
import {
  APPLE_EASE_OUT,
  APPLE_FLUID_EASE,
  modalOverlayVariants,
} from "@/lib/ai-search-animations";
import { MatchScoreCard } from "./modal/match-score-card";
import { OpportunitySpecsList } from "./modal/opportunity-specs-list";
import { ModalActionBar } from "./modal/modal-action-bar";

interface ScholarshipModalProps {
  result: SearchResult;
  isOpen: boolean;
  originRect?: DOMRect | null;
  triggerElement?: HTMLElement | null;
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

function getDirectionalOffset(originRect?: DOMRect | null) {
  if (!originRect || typeof window === "undefined") {
    return { x: 0, y: 24 };
  }

  const viewportCenterX = window.innerWidth / 2;
  const viewportCenterY = window.innerHeight / 2;
  const cardCenterX = originRect.left + originRect.width / 2;
  const cardCenterY = originRect.top + originRect.height / 2;

  const rawDx = (cardCenterX - viewportCenterX) * 0.32;
  const rawDy = (cardCenterY - viewportCenterY) * 0.32;

  return {
    x: Math.max(-180, Math.min(180, Math.round(rawDx))),
    y: Math.max(-140, Math.min(140, Math.round(rawDy))),
  };
}

export function ScholarshipModal({
  result,
  isOpen,
  originRect,
  triggerElement,
  onClose,
}: ScholarshipModalProps) {
  const t = useTranslations("aiSearch.modal");
  const titleId = useId();
  const descriptionId = useId();
  const prefersReducedMotion = useReducedMotion();

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const originOffset = useMemo(
    () => getDirectionalOffset(originRect),
    [originRect],
  );

  const restoreTriggerFocus = useCallback(() => {
    if (triggerElement && triggerElement.isConnected) {
      triggerElement.focus({ preventScroll: true });
    }
  }, [triggerElement]);

  const handleDismiss = useCallback(() => {
    onClose();
    requestAnimationFrame(restoreTriggerFocus);
  }, [onClose, restoreTriggerFocus]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleDismiss();
        return;
      }

      if (event.key === "Tab" && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter(
          (el) => el.offsetParent !== null || el === closeButtonRef.current,
        );

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (
          event.shiftKey &&
          (active === first || !sheetRef.current.contains(active))
        ) {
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
      cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [handleDismiss, isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  const category = getOpportunityCategory(result);
  const allTags = result.tags ?? (category ? [category] : []);
  const hasRequirements = Boolean(result.requirements?.length);
  const hasBenefits = Boolean(result.benefits?.length);

  const reveal = (index: number) => ({
    initial: prefersReducedMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: prefersReducedMotion ? 0.12 : 0.42,
      delay: prefersReducedMotion ? 0 : 0.08 + index * 0.05,
      ease: APPLE_EASE_OUT,
    },
  });

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="fixed inset-0 z-100 flex items-center justify-center overflow-hidden p-3 sm:p-6"
      variants={modalOverlayVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Backdrop scrim */}
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("closeLabel")}
        onClick={handleDismiss}
        className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[3px]"
      />

      {/* Modal Sheet — Editorial Main Pane + Structured Hairline Spec Rail */}
      <motion.div
        ref={sheetRef}
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                x: originOffset.x,
                y: originOffset.y,
                scale: originRect ? 0.86 : 0.94,
              }
        }
        animate={{
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          transition: prefersReducedMotion
            ? { duration: 0.12 }
            : { duration: 0.54, ease: APPLE_EASE_OUT },
        }}
        exit={
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.1 } }
            : {
                opacity: 0,
                x: Math.round(originOffset.x * 0.5),
                y: Math.round(originOffset.y * 0.5),
                scale: 0.92,
                transition: { duration: 0.32, ease: APPLE_FLUID_EASE },
              }
        }
        style={{ willChange: "transform, opacity" }}
        className="relative z-10 flex h-[88vh] max-h-[840px] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border border-border/80 bg-card shadow-[0_32px_96px_-24px_rgba(15,23,42,0.35)] outline-none lg:flex-row"
      >
        {/* Dedicated 44x44 RTL-safe close button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={handleDismiss}
          aria-label={t("closeLabel")}
          className="absolute end-4 top-4 z-30 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-card/95 text-muted-foreground shadow-xs backdrop-blur-md transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue"
        >
          <X className="size-5" aria-hidden="true" />
        </button>

        {/* Left / Primary Editorial Reading Pane */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-6 bg-gradient-to-b from-card to-transparent"
          />

          <div className="scholar-scrollbar flex-1 overflow-y-auto overscroll-contain px-6 py-7 sm:px-9 sm:py-9 lg:px-11 lg:py-10">
            <div className="mx-auto max-w-[62ch] space-y-8">
              <motion.header {...reveal(0)} className="pe-10 lg:pe-0">
                {allTags.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {allTags.map((tag, idx) => (
                      <Badge
                        key={tag}
                        variant={idx === 0 ? "outline" : "secondary"}
                        className={
                          idx === 0
                            ? "h-auto rounded-full border-scholar-blue/30 bg-scholar-blue/10 px-3 py-1 text-[13px] font-medium text-scholar-blue-dark dark:text-sky-300"
                            : "h-auto rounded-full px-3 py-1 text-[13px] font-medium"
                        }
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <h2
                  id={titleId}
                  className="font-display text-2xl font-bold leading-[1.18] tracking-tight text-foreground sm:text-[32px]"
                >
                  {result.title}
                </h2>

                {result.description ? (
                  <p
                    id={descriptionId}
                    className="mt-4 text-base leading-[1.68] text-foreground/85 sm:text-[17px]"
                  >
                    {result.description}
                  </p>
                ) : (
                  <p id={descriptionId} className="sr-only">
                    {result.title}
                  </p>
                )}
              </motion.header>

              {result.eligibility && (
                <motion.section
                  {...reveal(1)}
                  className="border-t border-border/70 pt-7"
                >
                  <h3 className="mb-3 text-[15px] font-semibold text-foreground">
                    {t("eligibilityOverview")}
                  </h3>
                  <div className="border-s-2 border-scholar-blue ps-4 text-base leading-[1.7] text-foreground/85">
                    {result.eligibility}
                  </div>
                </motion.section>
              )}

              {hasRequirements && (
                <motion.section
                  {...reveal(2)}
                  className="border-t border-border/70 pt-7"
                >
                  <h3 className="mb-3 text-[15px] font-semibold text-foreground">
                    {t("requirements")}
                  </h3>
                  <ol className="divide-y divide-border/60">
                    {result.requirements?.map((req, idx) => (
                      <li
                        key={idx}
                        className="flex items-baseline gap-3.5 py-3 text-base leading-[1.6] text-foreground/85 first:pt-1 last:pb-0"
                      >
                        <span className="w-6 shrink-0 text-[13px] font-semibold tabular-nums text-muted-foreground">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ol>
                </motion.section>
              )}

              {hasBenefits && (
                <motion.section
                  {...reveal(3)}
                  className="border-t border-border/70 pt-7"
                >
                  <h3 className="mb-3 text-[15px] font-semibold text-foreground">
                    {t("benefits")}
                  </h3>
                  <ul className="divide-y divide-border/60">
                    {result.benefits?.map((benefit, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 py-3 text-base leading-[1.6] text-foreground/85 first:pt-1 last:pb-0"
                      >
                        <Check
                          className="mt-1 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </motion.section>
              )}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-6 bg-gradient-to-t from-card to-transparent"
          />
        </div>

        {/* Right / Secondary Precision Spec Rail */}
        <motion.aside
          {...reveal(1)}
          className="scholar-scrollbar flex w-full flex-none flex-col gap-6 border-t border-border/75 bg-muted/30 p-6 sm:p-8 lg:h-full lg:w-[340px] lg:overflow-y-auto lg:border-s lg:border-t-0 lg:pt-16"
        >
          {result.match_percentage != null && (
            <MatchScoreCard matchPercentage={result.match_percentage} />
          )}

          <OpportunitySpecsList result={result} />

          <ModalActionBar result={result} onClose={handleDismiss} />
        </motion.aside>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
