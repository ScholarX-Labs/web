import "server-only";

import { unstable_cache } from "next/cache";
import {
  OPPORTUNITIES_API_URL,
  normalizeOpportunitiesPayload,
} from "./api-shared";
import {
  DEFAULT_OPPORTUNITIES_PAGE,
  DEFAULT_OPPORTUNITIES_PER_PAGE,
  normalizeOpportunitiesSearchParams,
  toOpportunitiesUrlSearchParams,
} from "./schema";
import type {
  OpportunitiesQuery,
  OpportunitiesResponse,
  SearchRawOpportunitiesResponse,
} from "./types";

export const OPPORTUNITIES_LIST_REVALIDATE = 300;

export { normalizeOpportunitiesSearchParams };

function createEmptyResponse(page: number): OpportunitiesResponse {
  return {
    opportunities: [],
    pagination: {
      page,
      perPage: DEFAULT_OPPORTUNITIES_PER_PAGE,
      total: 0,
      totalPages: 1,
    },
  };
}

/**
 * Throws on upstream/network/parse errors so `unstable_cache` never caches
 * transient failures as empty results for `OPPORTUNITIES_LIST_REVALIDATE`.
 */
async function fetchOpportunitiesUncached(
  query: OpportunitiesQuery,
): Promise<OpportunitiesResponse> {
  const params = toOpportunitiesUrlSearchParams(query);
  const page = query.page ?? DEFAULT_OPPORTUNITIES_PAGE;
  const perPage = query.per_page ?? DEFAULT_OPPORTUNITIES_PER_PAGE;

  const response = await fetch(`${OPPORTUNITIES_API_URL}?${params.toString()}`, {
    next: {
      revalidate: OPPORTUNITIES_LIST_REVALIDATE,
      tags: ["opportunities"],
    },
  });

  if (!response.ok) {
    throw new Error(`Upstream opportunities API returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as SearchRawOpportunitiesResponse;
  return normalizeOpportunitiesPayload(payload, page, perPage);
}

const getCachedOpportunities = unstable_cache(
  fetchOpportunitiesUncached,
  ["opportunities-list"],
  {
    revalidate: OPPORTUNITIES_LIST_REVALIDATE,
    tags: ["opportunities"],
  },
);

/** Server-side list fetch. Never throws; returns empty on upstream failure. */
export async function getOpportunitiesSSR(
  query: OpportunitiesQuery,
): Promise<OpportunitiesResponse> {
  const page = query.page ?? DEFAULT_OPPORTUNITIES_PAGE;
  try {
    return await getCachedOpportunities(query);
  } catch (error) {
    console.error("[opportunitiesSSR] fetch failed", {
      page,
      hasQuery: Boolean(query.query),
      error: error instanceof Error ? error.message : "unknown",
    });
    return createEmptyResponse(page);
  }
}
