import { getTranslations } from "next-intl/server";
import SummitPage from "../../summit/page";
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
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "summit" });

  return generateLocalizedMetadata({
    locale: locale as Locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.SUMMIT,
  });
}

export default SummitPage;
