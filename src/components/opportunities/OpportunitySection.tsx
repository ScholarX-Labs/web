"use client";

import { Suspense, useCallback, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { Skeleton } from "@/components/ui/skeleton";
import { useOpportunitiesSearch } from "@/hooks/queries/useOpportunitiesSearch";
import { useOpportunitySheet } from "@/hooks/use-opportunity-sheet";
import { opportunityGridContainer } from "@/lib/motion-variants";
import {
  ALLOWED_OPPORTUNITY_FILTER_KEYS,
  toOpportunitiesQueryFromState,
} from "@/lib/opportunities/schema";
import { OPPORTUNITY_SEARCH_PARSERS } from "@/lib/opportunities/search-parsers";
import type { OpportunitiesResponse } from "@/lib/opportunities/types";
import { cn } from "@/lib/utils";
import { OpportunitiesEmptyState } from "./OpportunitiesEmptyState";
import OpportunityCard from "./OpportunityCard";
import OpportunityModal from "./OpportunityModal";
import { OpportunityPagination } from "./OpportunityPagination";

function OpportunitiesGridSkeleton() {
  return (
    <div className="flex flex-col space-y-6 py-8">
      <Skeleton className="h-10 w-64 rounded-xl" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[360px] w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function OpportunitySection({
  initialData,
  initialQueryKey,
}: {
  initialData?: OpportunitiesResponse;
  initialQueryKey?: string;
}) {
  return (
    <Suspense fallback={<OpportunitiesGridSkeleton />}>
      <OpportunityResults
        initialData={initialData}
        initialQueryKey={initialQueryKey}
      />
    </Suspense>
  );
}

function OpportunityResults({
  initialData,
  initialQueryKey,
}: {
  initialData?: OpportunitiesResponse;
  initialQueryKey?: string;
}) {
  const t = useTranslations("opportunities");
  const sectionRef = useRef<HTMLElement | null>(null);
  const { activeSheet, openSheet, closeSheet, handleApply } =
    useOpportunitySheet("opportunities_grid");

  const [searchState, setSearchState] = useQueryStates(
    OPPORTUNITY_SEARCH_PARSERS,
    { shallow: true },
  );

  const query = useMemo(
    () => toOpportunitiesQueryFromState(searchState),
    [searchState],
  );

  const { data, isLoading, isFetching, error } = useOpportunitiesSearch(query, {
    initialData,
    initialQueryKey,
  });

  const handlePageChange = useCallback(
    (nextPage: number) => {
      const totalPages = data?.pagination?.totalPages ?? 1;
      if (nextPage < 1 || nextPage > totalPages) return;
      void setSearchState({ page: nextPage });
      sectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [data?.pagination?.totalPages, setSearchState],
  );

  const handleResetAll = useCallback(() => {
    void setSearchState({
      q: null,
      page: 1,
      category: null,
      subtype: null,
      fund_type: null,
      target_segment: null,
    });
  }, [setSearchState]);

  if (isLoading) {
    return <OpportunitiesGridSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20 text-center text-destructive">
        <h3 className="text-xl font-semibold">{t("results.errorTitle")}</h3>
        <p className="text-sm text-muted-foreground">
          {t("results.errorDescription")}
        </p>
      </div>
    );
  }

  const opportunities = data?.opportunities ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;
  const currentPage = searchState.page || 1;

  const formattedTotal =
    total > 0 && total < 10
      ? total
      : total > 0 && total % 10 !== 0
        ? `${Math.floor(total / 10) * 10}+`
        : total;

  const hasActiveFilters = ALLOWED_OPPORTUNITY_FILTER_KEYS.some(
    (key) => (searchState[key]?.length ?? 0) > 0,
  );

  return (
    <section
      ref={sectionRef}
      aria-busy={isFetching}
      className="scroll-mt-40 flex flex-col space-y-6 py-8 sm:py-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl md:text-4xl">
          {t("results.found", { count: formattedTotal })}
        </h2>

        {isFetching ? (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground"
          >
            <span
              className="size-2 animate-pulse rounded-full bg-[var(--color-hero-blue)]"
              aria-hidden="true"
            />
            <span>{t("results.updating")}</span>
          </span>
        ) : null}
      </div>

      {opportunities.length > 0 ? (
        <motion.div
          variants={opportunityGridContainer}
          initial="hidden"
          animate="visible"
          className={cn(
            "grid grid-cols-1 gap-6 transition-opacity duration-200 md:grid-cols-2 lg:grid-cols-3 lg:gap-7",
            isFetching && "opacity-65",
          )}
        >
          {opportunities.map((item, idx) => (
            <OpportunityCard
              key={item.id ?? `${item.title}-${idx}`}
              opportunity={item}
              isActiveSource={Boolean(
                activeSheet &&
                  item.id &&
                  activeSheet.opportunity.id === item.id,
              )}
              onOpen={openSheet}
            />
          ))}
        </motion.div>
      ) : (
        <OpportunitiesEmptyState
          searchQuery={searchState.q}
          hasActiveFilters={hasActiveFilters}
          onReset={handleResetAll}
        />
      )}

      <OpportunityPagination
        page={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />

      <AnimatePresence>
        {activeSheet ? (
          <OpportunityModal
            key={activeSheet.opportunity.id ?? activeSheet.opportunity.title}
            opportunity={activeSheet.opportunity}
            isOpen
            originRect={activeSheet.originRect}
            triggerElement={activeSheet.triggerElement}
            onApply={handleApply}
            onClose={closeSheet}
          />
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default OpportunitySection;
