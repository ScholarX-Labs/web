import { getLocalizedPublicEntries } from "@/lib/i18n/route-inventory";
import { buildLocalizedPath } from "@/lib/i18n/metadata";
import { SUPPORTED_LOCALES } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap() {
  const baseUrl = getSiteUrl();

  return getLocalizedPublicEntries()
    .filter((entry) => !entry.englishPath.includes("["))
    .flatMap((entry) =>
      SUPPORTED_LOCALES.map((locale) => ({
        url: `${baseUrl}${buildLocalizedPath(entry.englishPath, locale)}`,
        lastModified: new Date(),
        alternates: {
          languages: {
            en: `${baseUrl}${buildLocalizedPath(entry.englishPath, "en")}`,
            ar: `${baseUrl}${buildLocalizedPath(entry.englishPath, "ar")}`,
          },
        },
      })),
    );
}
