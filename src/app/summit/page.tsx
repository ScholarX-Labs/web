import { getLocale, getTranslations } from "next-intl/server";
import { generateLocalizedMetadata } from "@/lib/i18n/metadata";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { SummitHeroSection } from "@/components/summit/summit-hero-section";
import { SummitExpectSection } from "@/components/summit/summit-expect-section";
import { SummitAudienceSection } from "@/components/summit/summit-audience-section";
import { SummitLastEditionSection } from "@/components/summit/summit-last-edition-section";
import { SummitSpeakersSection } from "@/components/summit/summit-speakers-section";
import { SummitPartnersSection } from "@/components/summit/summit-partners-section";
import { SummitHighlightsSection } from "@/components/summit/summit-highlights-section";
import { SummitWhyStayUpdatedSection } from "@/components/summit/summit-why-stay-updated-section";

export const revalidate = 86400;
export const dynamic = "force-static";

export async function generateMetadata() {
  const requestedLocale = await getLocale().catch(() => DEFAULT_LOCALE);
  const locale: Locale = isLocale(requestedLocale)
    ? requestedLocale
    : DEFAULT_LOCALE;
  const t = await getTranslations({ locale, namespace: "summit" });

  return generateLocalizedMetadata({
    locale,
    title: t("meta.title"),
    description: t("meta.description"),
    pathname: ROUTES.SUMMIT,
  });
}

export default function SummitPage() {
  return (
    <div className="relative flex w-full flex-col overflow-x-clip">
      <SummitHeroSection />
      <SummitExpectSection />
      <SummitAudienceSection />
      <SummitLastEditionSection />
      <SummitSpeakersSection />
      <SummitPartnersSection />
      <SummitHighlightsSection />
      <SummitWhyStayUpdatedSection />
    </div>
  );
}
