import type { Metadata } from "next";
import type { Locale } from "./locales";
import { DEFAULT_LOCALE, LOCALE_CONFIG } from "./locales";
import { getSiteUrl } from "@/lib/site-url";

interface LocalizedMetadataArgs {
  locale: Locale;
  title: string;
  description: string;
  pathname: string;
}

export function buildLocalizedPath(pathname: string, locale: Locale) {
  if (locale === DEFAULT_LOCALE) return pathname;
  return pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
}

export function generateLocalizedMetadata({
  locale,
  title,
  description,
  pathname,
}: LocalizedMetadataArgs): Metadata {
  const baseUrl = getSiteUrl();
  const canonical = buildLocalizedPath(pathname, locale);
  const englishPath = buildLocalizedPath(pathname, "en");
  const arabicPath = buildLocalizedPath(pathname, "ar");

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}${canonical}`,
      languages: {
        en: `${baseUrl}${englishPath}`,
        ar: `${baseUrl}${arabicPath}`,
        "x-default": `${baseUrl}${englishPath}`,
      },
    },
    openGraph: {
      title,
      description,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
      url: `${baseUrl}${canonical}`,
    },
  };
}

export function getLangTag(locale: Locale) {
  return LOCALE_CONFIG[locale].bcp47Tag;
}
