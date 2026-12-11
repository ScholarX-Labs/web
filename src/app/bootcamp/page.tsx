import { getLocale, getTranslations } from "next-intl/server";
import { BootcampPageView } from "@/components/bootcamp/bootcamp-page-view";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { ROUTES } from "@/lib/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const requestedLocale = await getLocale().catch(() => DEFAULT_LOCALE);
  const locale: Locale = isLocale(requestedLocale)
    ? requestedLocale
    : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "bootcamp" });

  return generateLocalizedMetadata({
    locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.BOOTCAMP,
  });
}

export default function BootcampPage() {
  return <BootcampPageView />;
}
