"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "framer-motion";
import { ChevronDown, RefreshCcw, SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import SimpleDropdown from "@/components/opportunities/SimpleDropdown";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import { formatOpportunityTagLabel } from "@/lib/opportunities/labels";
import { OPPORTUNITY_FILTER_DEFINITIONS } from "@/lib/opportunities/schema";
import { OPPORTUNITY_SEARCH_PARSERS } from "@/lib/opportunities/search-parsers";
import type { OpportunityFilterKey } from "@/lib/opportunities/types";
import { cn } from "@/lib/utils";

const SPRING_DOCK = {
  type: "spring",
  stiffness: 260,
  damping: 28,
  mass: 0.9,
} as const;

export default function Filters() {
  const t = useTranslations("opportunities.filters");
  const tValues = useTranslations("opportunities.filters.values");
  const prefersReducedMotion = useReducedMotion();
  const { direction, isAtTop } = useScrollDirection(15);
  const { scrollYProgress } = useScroll();

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [isPinned, setIsPinned] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const [searchState, setSearchState] = useQueryStates(
    OPPORTUNITY_SEARCH_PARSERS,
    { shallow: true },
  );

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const syncBreakpoint = () => setIsDesktop(media.matches);
    syncBreakpoint();
    media.addEventListener("change", syncBreakpoint);
    return () => media.removeEventListener("change", syncBreakpoint);
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPinned(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const filterDefs = useMemo(
    () =>
      OPPORTUNITY_FILTER_DEFINITIONS.map((def) => ({
        key: def.key,
        label: t(def.labelKey),
        values: def.values.map((value) => ({
          value,
          displayName: t(`values.${value}`),
        })),
      })),
    [t],
  );

  const activeChips = useMemo(() => {
    const chips: {
      key: OpportunityFilterKey;
      value: string;
      label: string;
    }[] = [];

    for (const def of filterDefs) {
      const selected = searchState[def.key] ?? [];
      for (const value of selected) {
        chips.push({
          key: def.key,
          value,
          label: formatOpportunityTagLabel(value, tValues),
        });
      }
    }

    return chips;
  }, [filterDefs, searchState, tValues]);

  const hasActiveFilters = activeChips.length > 0;

  const handleToggleValue = (
    key: OpportunityFilterKey,
    value: string,
    checked: boolean,
  ) => {
    const current = searchState[key] ?? [];
    const next = checked
      ? current.includes(value)
        ? current
        : [...current, value]
      : current.filter((item) => item !== value);

    void setSearchState({
      [key]: next.length > 0 ? next : null,
      page: 1,
    });
  };

  const handleClearAll = () => {
    void setSearchState({
      category: null,
      subtype: null,
      fund_type: null,
      target_segment: null,
      page: 1,
    });
  };

  // Coordinate smoothly with PremiumHeaderClient:
  // - On desktop scrolling down, header hides (-100px) so filters dock at the VERY TOP (y: 0).
  // - On desktop scrolling up while pinned, filters glide smoothly down (y: 72) under the header.
  // - On mobile while pinned, offset cleanly beneath the floating mobile pill (y: 76).
  const dockOffsetY = !isPinned
    ? 0
    : isDesktop
      ? direction === "up" && !isAtTop
        ? 72
        : 0
      : 76;

  return (
    <>
      {/* Sentinel right above the sticky dock to detect pinned state */}
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none h-px w-full"
      />

      <motion.section
        aria-label={t("toggleFilters")}
        animate={{ y: dockOffsetY }}
        transition={prefersReducedMotion ? { duration: 0 } : SPRING_DOCK}
        className={cn(
          "sticky top-0 z-40 w-full transition-[padding] duration-300",
          isPinned ? "px-3 pt-2.5 sm:px-6 lg:px-8" : "px-0 pt-0",
        )}
      >
        <div
          className={cn(
            "relative mx-auto transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isPinned
              ? "max-w-7xl rounded-2xl border border-border/75 bg-background/80 px-4 py-2.5 shadow-[0_16px_44px_-14px_rgba(15,23,42,0.22)] ring-1 ring-white/40 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/80 dark:ring-white/10 sm:px-5"
              : "w-full border-b border-border/60 bg-background/85 px-6 py-4 backdrop-blur-xl sm:px-8 lg:px-12",
          )}
        >
          <div
            className={cn(
              "mx-auto flex flex-col gap-3",
              !isPinned && "container",
            )}
          >
            {/* Mobile compact bar when pinned so filters don't cover the viewport */}
            {!isDesktop && isPinned ? (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMobileExpanded((prev) => !prev)}
                  aria-expanded={mobileExpanded}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border/70 bg-card/80 px-3.5 py-1.5 text-sm font-semibold text-foreground transition-colors hover:border-[var(--color-hero-blue)]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]"
                >
                  <SlidersHorizontal
                    size={16}
                    className="text-[var(--color-hero-blue)]"
                    aria-hidden="true"
                  />
                  <span>{t("toggleFilters")}</span>
                  {hasActiveFilters ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-hero-blue)] px-1.5 text-[11px] font-bold text-white tabular-nums">
                      {activeChips.length}
                    </span>
                  ) : null}
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={cn(
                      "text-muted-foreground transition-transform duration-200",
                      mobileExpanded && "rotate-180",
                    )}
                  />
                </button>

                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="sx-btn inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-border/70 bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-[var(--color-hero-blue)]/40"
                  >
                    <RefreshCcw size={14} aria-hidden="true" />
                    <span>{t("clear")}</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Primary filter controls (always visible on desktop or when unpinned) */}
            {(isDesktop || !isPinned || mobileExpanded) && (
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {filterDefs.map((filter) => {
                    const selected = searchState[filter.key] ?? [];
                    return (
                      <SimpleDropdown
                        key={filter.key}
                        label={filter.label}
                        selectedLabel={
                          selected.length > 0
                            ? t("selectedCount", {
                                label: filter.label,
                                count: selected.length,
                              })
                            : undefined
                        }
                        options={filter.values}
                        selected={selected}
                        compact={isPinned}
                        onChange={(value, checked) =>
                          handleToggleValue(filter.key, value, checked)
                        }
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={!hasActiveFilters}
                  className={cn(
                    "sx-btn inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 text-sm font-semibold transition-colors",
                    isPinned ? "min-h-10 py-1.5" : "min-h-11 py-2",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]",
                    hasActiveFilters
                      ? "border-border bg-card text-foreground shadow-2xs hover:border-[var(--color-hero-blue)]/40 hover:bg-muted/60"
                      : "cursor-not-allowed border-border/50 bg-muted/30 text-muted-foreground/60",
                  )}
                >
                  <RefreshCcw size={15} aria-hidden="true" />
                  <span>{t("clear")}</span>
                </button>
              </div>
            )}

            {/* Animated Active Filter Chips */}
            <AnimatePresence initial={false}>
              {hasActiveFilters ? (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  aria-label={t("activeFiltersLabel")}
                  className="flex flex-wrap items-center gap-2"
                >
                  <AnimatePresence initial={false}>
                    {activeChips.map((chip) => (
                      <motion.button
                        key={`${chip.key}-${chip.value}`}
                        type="button"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        onClick={() =>
                          handleToggleValue(chip.key, chip.value, false)
                        }
                        aria-label={t("removeFilter", { label: chip.label })}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[var(--color-hero-blue)]/30 bg-[var(--color-hero-blue)]/10 px-3 py-1 text-xs font-semibold text-[var(--color-hero-blue-dark)] transition-colors hover:bg-[var(--color-hero-blue)]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] dark:text-sky-300"
                      >
                        <span>{chip.label}</span>
                        <X size={13} aria-hidden="true" />
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Subtle GPU scroll-progress hairline when docked */}
          {isPinned ? (
            <motion.div
              aria-hidden="true"
              style={{ scaleX: scrollYProgress }}
              className="pointer-events-none absolute right-4 bottom-0 left-4 h-[2px] origin-left rounded-full bg-gradient-to-r from-[var(--color-hero-blue)]/40 via-[var(--color-hero-blue)] to-sky-400/70 rtl:origin-right"
            />
          ) : null}
        </div>
      </motion.section>
    </>
  );
}
