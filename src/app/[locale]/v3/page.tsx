import { getTranslations, setRequestLocale } from "next-intl/server";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { HomePageView } from "@/components/home/home-page-view";

export const revalidate = 86400;
export const dynamic = "force-static";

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
    pathname: ROUTES.HOME_V3,
  });
}

export default async function LocalizedHomeV3Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  setRequestLocale(locale);

  return <HomePageView locale={locale} version="v3" isPreviewRoute />;
}
