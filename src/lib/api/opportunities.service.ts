import { apiClient } from "@/lib/api/client";
import {
  OPPORTUNITIES_API_URL,
  mapOpportunity,
  normalizeOpportunitiesPayload,
} from "../opportunities/api-shared";
import {
  DEFAULT_OPPORTUNITIES_PAGE,
  DEFAULT_OPPORTUNITIES_PER_PAGE,
  toOpportunitiesUrlSearchParams,
} from "../opportunities/schema";
import type {
  OpportunitiesQuery,
  OpportunitiesResponse,
  SearchRawOpportunitiesResponse,
} from "../opportunities/types";

export { mapOpportunity };

const DEFAULT_QUERY: OpportunitiesQuery = {
  page: DEFAULT_OPPORTUNITIES_PAGE,
  per_page: DEFAULT_OPPORTUNITIES_PER_PAGE,
};

export const opportunitiesService = {
  getOpportunities: async (
    query: OpportunitiesQuery = DEFAULT_QUERY,
  ): Promise<OpportunitiesResponse> => {
    const mergedQuery = { ...DEFAULT_QUERY, ...query };
    const params = toOpportunitiesUrlSearchParams(mergedQuery);

    const response = await apiClient.get<SearchRawOpportunitiesResponse>(
      `${OPPORTUNITIES_API_URL}?${params.toString()}`,
    );

    if (!Array.isArray(response.data?.opportunities)) {
      console.error("[opportunitiesService] Expected opportunities array", {
        hasData: Boolean(response.data),
      });
    }

    return normalizeOpportunitiesPayload(
      response.data,
      mergedQuery.page ?? DEFAULT_OPPORTUNITIES_PAGE,
      mergedQuery.per_page ?? DEFAULT_OPPORTUNITIES_PER_PAGE,
    );
  },
};
