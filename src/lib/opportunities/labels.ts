export interface TranslationValueLookup {
  (key: string): string;
  has?: (key: string) => boolean;
}

/**
 * Safely resolve a localized label for dynamic opportunity tags (subtype, fund_type, etc.).
 * Falls back to humanizing the raw slug so raw `next-intl` key paths never leak to UI.
 */
export function formatOpportunityTagLabel(
  rawValue: string,
  tValues: TranslationValueLookup,
): string {
  const trimmed = rawValue.trim();
  if (!trimmed) return "";

  const normalizedKey = trimmed.toLowerCase().replace(/[\s-]+/g, "_");
  if (tValues.has?.(normalizedKey)) {
    return tValues(normalizedKey);
  }
  if (tValues.has?.(trimmed)) {
    return tValues(trimmed);
  }

  return trimmed
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
