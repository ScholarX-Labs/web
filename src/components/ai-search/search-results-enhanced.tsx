"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { SearchResult } from "@/lib/ai-search/types";
import { sortSearchResults, type SortOption } from "@/lib/ai-search/sort";
import { resultsContainerVariants } from "@/lib/ai-search-animations";
import { ResultsToolbar } from "./results-toolbar";
import { ScholarshipCard } from "./scholarship-card";

interface SearchResultsProps {
  query: string;
  results: SearchResult[];
  sortBy: SortOption;
  selectedOpportunityId: string | null;
  onSortChange: (sort: SortOption) => void;
  onSelectOpportunity: (
    result: SearchResult,
    originRect: DOMRect,
    triggerElement: HTMLElement,
  ) => void;
  onEditSearch: () => void;
}

const PAGE_SIZE = 6;

export function SearchResults({
  query,
  results,
  sortBy,
  selectedOpportunityId,
  onSortChange,
  onSelectOpportunity,
  onEditSearch,
}: SearchResultsProps) {
  const t = useTranslations("aiSearch");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const sortedResults = useMemo(
    () => sortSearchResults(results, sortBy),
    [results, sortBy],
  );

  const visibleResults = sortedResults.slice(0, visibleCount);
  const hasMore = visibleCount < sortedResults.length;

  return (
    <section aria-label={t("results.title")} className="bg-background pb-12">
      <ResultsToolbar
        query={query}
        visibleCount={visibleResults.length}
        totalCount={sortedResults.length}
        sortBy={sortBy}
        onSortChange={onSortChange}
        onEditSearch={onEditSearch}
      />

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <aside
          aria-label={t("disclaimer.title")}
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-start text-xs leading-relaxed text-amber-950 dark:text-amber-200 sm:text-sm"
        >
          <Info
            className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold">{t("disclaimer.title")}: </span>
            <span className="opacity-90">{t("disclaimer.body")}</span>
          </p>
        </aside>

        <motion.div
          variants={resultsContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {visibleResults.map((result, index) => (
            <ScholarshipCard
              key={result.id ?? `${result.title}-${index}`}
              result={result}
              onViewDetails={onSelectOpportunity}
              isSelected={Boolean(result.id && selectedOpportunityId === result.id)}
            />
          ))}
        </motion.div>

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="min-h-11 cursor-pointer rounded-full border border-scholar-blue/35 bg-card px-8 py-2.5 text-sm font-semibold text-scholar-blue-dark transition-colors duration-150 hover:bg-scholar-blue/10 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue dark:text-sky-300"
            >
              {t("results.loadMore")}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
