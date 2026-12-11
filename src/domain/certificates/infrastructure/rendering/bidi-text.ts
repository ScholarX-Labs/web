import arabicReshaper from "arabic-reshaper";
import bidiFactory from "bidi-js";

const bidi = bidiFactory();

const ARABIC_SCRIPT_REGEX =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Returns true if the input contains any Arabic-script character. */
export function containsArabic(text: string): boolean {
  return ARABIC_SCRIPT_REGEX.test(text);
}

/**
 * Shapes Arabic contextual forms and applies Unicode BiDi visual reordering
 * so pdf-lib draws pure Arabic and mixed Arabic/Latin strings accurately.
 * Purely LTR strings are returned unchanged.
 */
export function shapeCertificateText(text: string): string {
  const normalized = text.trim();
  if (!normalized || !containsArabic(normalized)) {
    return normalized;
  }

  const reshaped = arabicReshaper.convertArabic(normalized);
  const embeddingLevels = bidi.getEmbeddingLevels(reshaped, "auto");
  return bidi.getReorderedString(reshaped, embeddingLevels);
}
