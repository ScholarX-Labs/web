"use client";

import { useCallback } from "react";
import {
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from "nuqs";
import { SORT_OPTIONS, type SortOption } from "@/lib/ai-search/sort";

/**
 * Manages AI Search URL state (`?q=`, `?o=`, `?sort=`) via `nuqs`
 * so deep-links, browser Back/Forward, and locale prefixes work without manual sync effects.
 */
export function useAiSearchState() {
  const [query, setQuery] = useQueryState(
    "q",
    parseAsString.withDefault("").withOptions({
      history: "push",
      scroll: false,
    }),
  );

  const [selectedOpportunityId, setSelectedOpportunityId] = useQueryState(
    "o",
    parseAsString.withOptions({
      history: "replace",
      scroll: false,
    }),
  );

  const [sortBy, setSortBy] = useQueryState(
    "sort",
    parseAsStringLiteral(SORT_OPTIONS)
      .withDefault("match")
      .withOptions({
        history: "replace",
        scroll: false,
      }),
  );

  const submitSearch = useCallback(
    (nextQuery: string) => {
      const trimmed = nextQuery.trim();
      void setSelectedOpportunityId(null);
      void setQuery(trimmed || null);
    },
    [setQuery, setSelectedOpportunityId],
  );

  const clearSearch = useCallback(() => {
    void setSelectedOpportunityId(null);
    void setQuery(null);
  }, [setQuery, setSelectedOpportunityId]);

  const selectOpportunity = useCallback(
    (id: string | null) => {
      void setSelectedOpportunityId(id);
    },
    [setSelectedOpportunityId],
  );

  const updateSort = useCallback(
    (nextSort: SortOption) => {
      void setSortBy(nextSort);
    },
    [setSortBy],
  );

  return {
    query,
    selectedOpportunityId,
    sortBy,
    submitSearch,
    clearSearch,
    selectOpportunity,
    updateSort,
  };
}
