/**
 * Single source of truth for ScholarX's public canonical site origin.
 *
 * Used by root metadata (`metadataBase`), localized canonical/OG alternates,
 * `sitemap.ts`, and `robots.ts` so every SEO artifact resolves to the same host.
 */
export const DEFAULT_SITE_URL = "https://scholar-x.org";

export function resolveSiteUrl(rawUrl?: string): string {
  const candidate = rawUrl?.trim();

  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // Fall through to DEFAULT_SITE_URL when env contains a malformed value.
    }
  }

  return DEFAULT_SITE_URL;
}

export function getSiteUrl(): string {
  return resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
}

export function getSiteOriginUrl(): URL {
  return new URL(getSiteUrl());
}
