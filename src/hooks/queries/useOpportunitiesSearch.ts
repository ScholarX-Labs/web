import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/config/query-keys";
import { opportunitiesService } from "@/lib/api/opportunities.service";
import { serializeOpportunitiesQueryKey } from "@/lib/opportunities/schema";
import type {
  OpportunitiesQuery,
  OpportunitiesResponse,
} from "@/lib/opportunities/types";

/**
 * Fetch opportunities with filtering and pagination.
 * Only attaches SSR `initialData` when the active query matches `initialQueryKey`,
 * preventing stale server payloads from seeding newly navigated queries.
 */
export const useOpportunitiesSearch = (
  filters: OpportunitiesQuery,
  options?: { initialData?: OpportunitiesResponse; initialQueryKey?: string },
) => {
  const matchesInitialQuery =
    Boolean(options?.initialData) &&
    Boolean(options?.initialQueryKey) &&
    serializeOpportunitiesQueryKey(filters) === options?.initialQueryKey;

  return useQuery({
    queryKey: queryKeys.opportunities.list(filters),
    queryFn: () => opportunitiesService.getOpportunities(filters),
    placeholderData: (previousData) => previousData,
    ...(matchesInitialQuery && options?.initialData
      ? { initialData: options.initialData }
      : {}),
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchOnMount: matchesInitialQuery ? false : true,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};
