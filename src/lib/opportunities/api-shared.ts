import {
  Categories,
  Funding,
  OpportunityType,
  TargetSegment,
  type OpportunitiesResponse,
  type Opportunity,
  type SearchRawOpportunitiesResponse,
  type SearchRawOpportunity,
} from "./types";
import { DEFAULT_OPPORTUNITIES_PER_PAGE } from "./schema";

export const OPPORTUNITIES_API_URL =
  process.env.NEXT_PUBLIC_OPPORTUNITIES_API_URL ||
  "https://scholarx-search-api.vercel.app/api/opportunities";

export function mapOpportunity(raw: {
  id: string;
  data: Partial<SearchRawOpportunity>;
}): Opportunity {
  const { data } = raw;
  const type: NonNullable<SearchRawOpportunity["type"]> = data.type ?? {};

  return {
    id: raw.id,
    title: data.title ?? "Untitled opportunity",
    description: data.description ?? "",
    applicationLink: data.application_link ?? "",
    eligibility: data.eligibility ?? "",
    country: Array.isArray(data.country) ? data.country : [],
    location: data.location ?? "",
    startDate: data.start_date ?? "",
    endDate: data.end_date ?? "",
    duration: data.duration ?? "",
    fundType: (Array.isArray(data.fund_type) ? data.fund_type : []) as Funding[],
    benefits: Array.isArray(data.benefits) ? data.benefits : [],
    applicationFee: data.application_fee ?? "",
    officialWebsite: data.official_website ?? "",
    deadline: data.deadline ?? "",
    gpa:
      data.gpa !== null && data.gpa !== undefined
        ? Number(data.gpa)
        : undefined,
    minAge:
      data.min_age !== null && data.min_age !== undefined
        ? Number(data.min_age)
        : null,
    maxAge:
      data.max_age !== null && data.max_age !== undefined
        ? Number(data.max_age)
        : null,
    category: type.category as Categories,
    subtype: (Array.isArray(type.subtype)
      ? type.subtype
      : []) as OpportunityType[],
    targetSegment: (Array.isArray(data.target_segment)
      ? data.target_segment
      : []) as TargetSegment[],
    eligibleNationalities: Array.isArray(data.eligible_nationalities)
      ? data.eligible_nationalities
      : [],
    documentsRequired: Array.isArray(data.documents_required)
      ? data.documents_required
      : [],
    languageRequirements:
      typeof data.language_requirements === "object" &&
      data.language_requirements !== null &&
      !Array.isArray(data.language_requirements)
        ? data.language_requirements
        : {},
    isRemote: Boolean(data.is_remote),
  };
}

export function normalizeOpportunitiesPayload(
  payload: Partial<SearchRawOpportunitiesResponse> | null | undefined,
  fallbackPage: number,
  fallbackPerPage: number = DEFAULT_OPPORTUNITIES_PER_PAGE,
): OpportunitiesResponse {
  const rawItems = Array.isArray(payload?.opportunities)
    ? payload.opportunities
    : [];
  const pagination = payload?.pagination;

  return {
    opportunities: rawItems.map((item) =>
      mapOpportunity({ id: item.id, data: item.data ?? {} }),
    ),
    pagination: {
      page: pagination?.page ?? fallbackPage,
      perPage: pagination?.per_page ?? fallbackPerPage,
      total: pagination?.total ?? rawItems.length,
      totalPages: pagination?.total_pages ?? 1,
    },
  };
}
