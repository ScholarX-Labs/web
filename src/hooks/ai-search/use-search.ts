"use client";

import { useQuery } from "@tanstack/react-query";
import { AiSearchApiError, aiSearchService } from "@/lib/api/ai-search.service";

export function useSearch(query: string) {
  const trimmed = query.trim();

  return useQuery({
    queryKey: ["search", trimmed],
    queryFn: ({ signal }) => aiSearchService.search(trimmed, signal),
    enabled: trimmed.length > 0,
    staleTime: 5 * 60 * 1000, // cached for 5 minutes
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (
        error instanceof AiSearchApiError &&
        (error.code === "VALIDATION" || error.code === "RATE_LIMIT")
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
}
