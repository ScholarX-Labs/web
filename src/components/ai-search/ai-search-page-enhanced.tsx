"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { SearchHero } from "@/components/ai-search/search-hero-enhanced";
import { SearchResults } from "@/components/ai-search/search-results-enhanced";
import { SearchErrorState } from "@/components/ai-search/search-error-state";
import { SearchEmptyState } from "@/components/ai-search/search-empty-state";
import { ScholarshipModal } from "@/components/ai-search/scholarship-modal-enhanced";
import {
  LoadingStateOverlay,
  useStageTimeline,
} from "@/components/ai-search/loading";
import { useSearch } from "@/hooks/ai-search/use-search";
import { useAiSearchState } from "@/hooks/ai-search/use-ai-search-state";
import type { SearchResult } from "@/lib/ai-search/types";

const HOW_IT_WORKS_STEPS = ["step1", "step2", "step3"] as const;

interface ActiveModalContext {
  resultId?: string;
  originRect: DOMRect;
  triggerElement: HTMLElement;
}

export default function EnhancedAISearchPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <EnhancedAISearchPageInner />
      </Suspense>
    </MotionConfig>
  );
}

function EnhancedAISearchPageInner() {
  const t = useTranslations("aiSearch");
  const prefersReducedMotion = useReducedMotion();
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [activeModalContext, setActiveModalContext] =
    useState<ActiveModalContext | null>(null);
  const [fallbackSelectedResult, setFallbackSelectedResult] =
    useState<SearchResult | null>(null);

  const resultsRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLTextAreaElement>(null);

  const {
    query,
    selectedOpportunityId,
    sortBy,
    submitSearch,
    selectOpportunity,
    updateSort,
  } = useAiSearchState();

  const {
    data: results = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSearch(query);

  const hasSearched = query.trim().length > 0;
  const loading = hasSearched && (isLoading || isFetching);
  const { currentStage, progress, showLoadingUi } = useStageTimeline(loading);

  const selectedResult = useMemo(() => {
    if (fallbackSelectedResult) return fallbackSelectedResult;
    if (!selectedOpportunityId) return null;
    return results.find((item) => item.id === selectedOpportunityId) ?? null;
  }, [fallbackSelectedResult, results, selectedOpportunityId]);

  useEffect(() => {
    if (!hasSearched || !resultsRef.current) return;
    const behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth";
    const timer = window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior, block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [query, hasSearched, prefersReducedMotion]);

  function handleFocusSearchInput() {
    const behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth";
    heroRef.current?.scrollIntoView({ behavior, block: "start" });
    window.setTimeout(() => {
      searchInputRef.current?.focus();
      setLiveAnnouncement(t("hero.focusAnnouncement"));
    }, prefersReducedMotion ? 0 : 220);
  }

  function handleSelectOpportunity(
    item: SearchResult,
    originRect: DOMRect,
    triggerElement: HTMLElement,
  ) {
    setActiveModalContext({
      resultId: item.id,
      originRect,
      triggerElement,
    });

    if (item.id) {
      setFallbackSelectedResult(null);
      selectOpportunity(item.id);
    } else {
      setFallbackSelectedResult(item);
    }
  }

  function handleCloseModal() {
    setActiveModalContext(null);
    setFallbackSelectedResult(null);
    selectOpportunity(null);
  }

  const stageLabel = loading
    ? t(`loading.stages.${currentStage.indicator.labelKey}`)
    : undefined;

  const modalOriginRect =
    selectedResult &&
    activeModalContext &&
    activeModalContext.resultId === selectedResult.id
      ? activeModalContext.originRect
      : null;

  const modalTriggerElement =
    selectedResult &&
    activeModalContext &&
    activeModalContext.resultId === selectedResult.id
      ? activeModalContext.triggerElement
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </div>

      <div className="flex-1">
        {/* Hero Section */}
        <div ref={heroRef}>
          <SearchHero
            initialQuery={query}
            onSearch={submitSearch}
            isLoading={loading}
            statusLabel={stageLabel}
            inputRef={searchInputRef}
          />
        </div>

        {/* Pre-search How It Works */}
        {!hasSearched ? (
          <section
            aria-labelledby="ai-search-how-it-works-heading"
            className="border-t border-border/60 bg-background py-14"
          >
            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-col gap-2 text-start">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-scholar-blue-dark dark:text-sky-300">
                  {t("howItWorks.eyebrow")}
                </p>
                <h2
                  id="ai-search-how-it-works-heading"
                  className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  {t("howItWorks.title")}
                </h2>
              </div>

              <ol className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {HOW_IT_WORKS_STEPS.map((stepKey, index) => (
                  <li
                    key={stepKey}
                    className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-card p-6 text-start shadow-xs"
                  >
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-scholar-blue-dark dark:text-sky-300">
                      0{index + 1}
                    </span>
                    <h3 className="text-lg font-bold text-foreground">
                      {t(`howItWorks.steps.${stepKey}.title`)}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t(`howItWorks.steps.${stepKey}.body`)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        ) : (
          <div ref={resultsRef} className="border-t border-border/60">
            {loading ? (
              showLoadingUi ? (
                <LoadingStateOverlay
                  isLoading={loading}
                  currentStage={currentStage}
                  progress={progress}
                />
              ) : (
                <div className="min-h-[320px]" aria-busy="true" />
              )
            ) : isError ? (
              <SearchErrorState
                error={error}
                onRetry={() => void refetch()}
                onEditSearch={handleFocusSearchInput}
              />
            ) : results.length === 0 ? (
              <SearchEmptyState
                onSelectSuggestion={submitSearch}
                onEditSearch={handleFocusSearchInput}
              />
            ) : (
              <SearchResults
                key={query}
                query={query}
                results={results}
                sortBy={sortBy}
                selectedOpportunityId={
                  selectedResult?.id ?? selectedOpportunityId
                }
                onSortChange={updateSort}
                onSelectOpportunity={handleSelectOpportunity}
                onEditSearch={handleFocusSearchInput}
              />
            )}
          </div>
        )}

        {/* Closing CTA */}
        <section
          aria-labelledby="ai-search-closing-heading"
          className="border-t border-border/60 bg-[#0a0f1e] py-16 text-white"
        >
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 text-center sm:px-6">
            <h2
              id="ai-search-closing-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {t("closingCta.title")}
            </h2>
            <p className="text-base leading-relaxed text-white/75">
              {t("closingCta.description")}
            </p>
            <button
              type="button"
              onClick={handleFocusSearchInput}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0a0f1e] transition-colors duration-150 hover:bg-white/90 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f1e]"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
              <span>{t("closingCta.cta")}</span>
            </button>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {selectedResult ? (
          <ScholarshipModal
            key={selectedResult.id ?? selectedResult.title}
            result={selectedResult}
            isOpen
            originRect={modalOriginRect}
            triggerElement={modalTriggerElement}
            onClose={handleCloseModal}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
