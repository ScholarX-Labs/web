import { evaluate } from "flags/next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { homepageVersionFlag, v3StudentStoriesFlag } from "@/flags";
import { HomePageView } from "@/components/home/home-page-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "home" });

  return generateLocalizedMetadata({
    locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.HOME,
  });
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  setRequestLocale(locale);

  const [version, showStudentStories] = await evaluate([
    homepageVersionFlag,
    v3StudentStoriesFlag,
  ]);

  return (
    <HomePageView
      locale={locale}
      version={version}
      showStudentStories={showStudentStories}
    />
  );
}
