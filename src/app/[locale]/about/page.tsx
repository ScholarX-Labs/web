import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutPageView } from "../../about/components/about-page-view";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";

export const revalidate = 86400;
export const dynamic = "force-static";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "about" });

  return generateLocalizedMetadata({
    locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.ABOUT,
  });
}

export default async function LocalizedAboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  setRequestLocale(locale);

  return <AboutPageView locale={locale} />;
}
