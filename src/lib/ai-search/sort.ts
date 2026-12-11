import type { SearchResult } from "./types";

export const SORT_OPTIONS = ["match", "deadline"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

interface SortStrategy {
  labelKey: "results.bestMatch" | "results.deadline";
  compare: (a: SearchResult, b: SearchResult) => number;
}

function parseDeadlineTimestamp(deadline?: string): number {
  if (!deadline) return Number.POSITIVE_INFINITY;
  const timestamp = Date.parse(deadline);
  return Number.isNaN(timestamp) ? Number.POSITIVE_INFINITY : timestamp;
}

function compareByMatchDesc(a: SearchResult, b: SearchResult): number {
  return (b.match_percentage ?? 0) - (a.match_percentage ?? 0);
}

/**
 * Open/Closed Strategy Registry for sorting AI Search results.
 */
export const SORT_STRATEGIES: Record<SortOption, SortStrategy> = {
  match: {
    labelKey: "results.bestMatch",
    compare: compareByMatchDesc,
  },
  deadline: {
    labelKey: "results.deadline",
    compare: (a, b) => {
      const tsA = parseDeadlineTimestamp(a.deadline);
      const tsB = parseDeadlineTimestamp(b.deadline);
      if (tsA !== tsB) return tsA - tsB;
      return compareByMatchDesc(a, b);
    },
  },
};

/**
 * Returns a new sorted array of search results without mutating the input.
 */
export function sortSearchResults(
  results: readonly SearchResult[],
  sortBy: SortOption,
): SearchResult[] {
  const strategy = SORT_STRATEGIES[sortBy] ?? SORT_STRATEGIES.match;
  return [...results].sort(strategy.compare);
}
