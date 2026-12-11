import {
  Categories,
  Funding,
  OpportunityType,
  TargetSegment,
  type OpportunitiesQuery,
  type OpportunityFilterKey,
} from "./types";

export const DEFAULT_OPPORTUNITIES_PAGE = 1;
export const DEFAULT_OPPORTUNITIES_PER_PAGE = 12;
export const MAX_OPPORTUNITIES_PAGE = 1000;
export const MAX_OPPORTUNITIES_QUERY_LENGTH = 200;
export const MAX_OPPORTUNITIES_FILTER_VALUES = 10;

export interface OpportunityFilterDefinition {
  key: OpportunityFilterKey;
  labelKey: "category" | "subtype" | "funding" | "targetSegment";
  values: readonly string[];
}

export const OPPORTUNITY_FILTER_DEFINITIONS: readonly OpportunityFilterDefinition[] =
  [
    {
      key: "category",
      labelKey: "category",
      values: Object.values(Categories),
    },
    {
      key: "subtype",
      labelKey: "subtype",
      values: Object.values(OpportunityType),
    },
    {
      key: "fund_type",
      labelKey: "funding",
      values: Object.values(Funding),
    },
    {
      key: "target_segment",
      labelKey: "targetSegment",
      values: Object.values(TargetSegment),
    },
  ] as const;

export const ALLOWED_OPPORTUNITY_FILTER_KEYS: readonly OpportunityFilterKey[] =
  OPPORTUNITY_FILTER_DEFINITIONS.map((def) => def.key);

export interface OpportunitiesSearchState {
  q: string;
  page: number;
  category: string[];
  subtype: string[];
  fund_type: string[];
  target_segment: string[];
}

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function normalizeQueryText(raw: string): string | undefined {
  const normalized = raw.trim().slice(0, MAX_OPPORTUNITIES_QUERY_LENGTH);
  return normalized.length > 0 ? normalized : undefined;
}

function normalizeFilterValues(raw: string | string[] | undefined): string[] {
  const joined = Array.isArray(raw) ? raw.join(",") : (raw ?? "");
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of joined.split(",")) {
    const trimmed = part.trim().slice(0, 80);
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
    if (result.length >= MAX_OPPORTUNITIES_FILTER_VALUES) break;
  }

  return result;
}

function normalizePageNumber(raw: number | string | string[] | undefined): number {
  const parsed = typeof raw === "number" ? raw : Number(firstValue(raw));
  if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_OPPORTUNITIES_PAGE;
  return Math.min(Math.floor(parsed), MAX_OPPORTUNITIES_PAGE);
}

/**
 * Normalize raw URL search params into a stable, cache-friendly query.
 * Only whitelisted keys survive, keeping the `unstable_cache` key space bounded.
 */
export function normalizeOpportunitiesSearchParams(
  searchParams: RawSearchParams = {},
): OpportunitiesQuery {
  const query: OpportunitiesQuery = {
    page: normalizePageNumber(searchParams.page),
    per_page: DEFAULT_OPPORTUNITIES_PER_PAGE,
  };

  const q = normalizeQueryText(firstValue(searchParams.q ?? searchParams.query));
  if (q) query.query = q;

  for (const key of ALLOWED_OPPORTUNITY_FILTER_KEYS) {
    const values = normalizeFilterValues(searchParams[key]);
    if (values.length > 0) {
      query[key] = values.join(",");
    }
  }

  return query;
}

/**
 * Build a normalized `OpportunitiesQuery` from client `nuqs` search state,
 * matching `normalizeOpportunitiesSearchParams` output 1-to-1.
 */
export function toOpportunitiesQueryFromState(
  state: OpportunitiesSearchState,
): OpportunitiesQuery {
  const query: OpportunitiesQuery = {
    page: normalizePageNumber(state.page),
    per_page: DEFAULT_OPPORTUNITIES_PER_PAGE,
  };

  const q = normalizeQueryText(state.q);
  if (q) query.query = q;

  for (const key of ALLOWED_OPPORTUNITY_FILTER_KEYS) {
    const values = normalizeFilterValues(state[key]);
    if (values.length > 0) {
      query[key] = values.join(",");
    }
  }

  return query;
}

/**
 * Canonical string key for comparing SSR `initialData` against active client queries.
 */
export function serializeOpportunitiesQueryKey(
  query: OpportunitiesQuery,
): string {
  const normalized: Record<string, string | number> = {
    page: normalizePageNumber(query.page),
    per_page: query.per_page ?? DEFAULT_OPPORTUNITIES_PER_PAGE,
  };

  if (query.query) {
    const q = normalizeQueryText(query.query);
    if (q) normalized.query = q;
  }

  for (const key of ALLOWED_OPPORTUNITY_FILTER_KEYS) {
    const raw = query[key];
    if (raw) {
      const values = normalizeFilterValues(raw);
      if (values.length > 0) {
        normalized[key] = values.join(",");
      }
    }
  }

  return JSON.stringify(normalized);
}

/**
 * Whether any search query, filter, or non-default page is currently active.
 */
export function hasActiveOpportunityCriteria(query: OpportunitiesQuery): boolean {
  if (Boolean(query.query?.trim())) return true;
  if ((query.page ?? DEFAULT_OPPORTUNITIES_PAGE) > DEFAULT_OPPORTUNITIES_PAGE) {
    return true;
  }
  return ALLOWED_OPPORTUNITY_FILTER_KEYS.some(
    (key) => Boolean(query[key] && query[key].length > 0),
  );
}

/**
 * Serialize a normalized `OpportunitiesQuery` into upstream API URLSearchParams.
 */
export function toOpportunitiesUrlSearchParams(
  query: OpportunitiesQuery,
): URLSearchParams {
  const params = new URLSearchParams();
  if (query.query) params.set("q", query.query);
  params.set("page", String(normalizePageNumber(query.page)));
  params.set(
    "per_page",
    String(query.per_page ?? DEFAULT_OPPORTUNITIES_PER_PAGE),
  );

  for (const key of ALLOWED_OPPORTUNITY_FILTER_KEYS) {
    const value = query[key];
    if (typeof value === "string" && value.length > 0) {
      params.set(key, value);
    }
  }

  return params;
}

/**
 * Returns true if `deadline` parses to a valid date on or after the start of today (UTC).
 */
export function isUpcomingOpportunityDeadline(
  deadline?: string,
  now: Date = new Date(),
): boolean {
  if (!deadline) return false;
  const parsedMs = Date.parse(deadline);
  if (Number.isNaN(parsedMs)) return false;

  const startOfTodayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  return parsedMs >= startOfTodayUtc;
}
