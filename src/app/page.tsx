import { evaluate } from "flags/next";
import { getLocale, getTranslations } from "next-intl/server";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { homepageVersionFlag, v3StudentStoriesFlag } from "@/flags";
import { HomePageView } from "@/components/home/home-page-view";

export async function generateMetadata() {
  const requestedLocale = await getLocale().catch(() => DEFAULT_LOCALE);
  const locale: Locale = isLocale(requestedLocale)
    ? requestedLocale
    : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "home" });

  return generateLocalizedMetadata({
    locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.HOME,
  });
}

export default async function HomePage() {
  const [requestedLocale, [version, showStudentStories]] = await Promise.all([
    getLocale().catch(() => DEFAULT_LOCALE),
    evaluate([homepageVersionFlag, v3StudentStoriesFlag]),
  ]);
  const locale: Locale = isLocale(requestedLocale)
    ? requestedLocale
    : DEFAULT_LOCALE;

  return (
    <HomePageView
      locale={locale}
      version={version}
      showStudentStories={showStudentStories}
    />
  );
}
