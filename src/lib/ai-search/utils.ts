import type { SearchResult } from "./types";

export { cn } from "@/lib/utils";

/**
 * Maximum query length accepted by both the AI Search UI and `/api/opportunities/search`.
 */
export const AI_SEARCH_MAX_QUERY_LENGTH = 300;

/**
 * Curated suggestion keys shared between the Hero and Empty State.
 */
export const AI_SEARCH_SUGGESTION_KEYS = [
  "pharmacyStudent",
  "europeVolunteering",
  "entrepreneurshipSummer",
] as const;

export type AiSearchSuggestionKey = (typeof AI_SEARCH_SUGGESTION_KEYS)[number];

/**
 * Resolves the primary display category for an opportunity card or modal.
 */
export function getOpportunityCategory(result: SearchResult): string | null {
  if (result.category) return result.category;
  if (result.tags && result.tags.length > 0) return result.tags[0];
  return null;
}

/**
 * Validates and returns a safe `http:`/`https:` URL string, or `null` if invalid/unsafe.
 */
export function getSafeExternalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Extracts a clean hostname (without `www.`) from an external URL, or `null` if invalid.
 */
export function getSafeHostname(rawUrl?: string | null): string | null {
  const safeUrl = getSafeExternalUrl(rawUrl);
  if (!safeUrl) return null;

  try {
    return new URL(safeUrl).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
