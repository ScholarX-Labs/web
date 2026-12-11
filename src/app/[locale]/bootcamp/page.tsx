import { getTranslations } from "next-intl/server";
import { BootcampPageView } from "@/components/bootcamp/bootcamp-page-view";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { ROUTES } from "@/lib/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "bootcamp" });

  return generateLocalizedMetadata({
    locale: locale as Locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.BOOTCAMP,
  });
}

export default function LocalizedBootcampPage() {
  return <BootcampPageView />;
}
