import { V3Footer } from "@/components/home/v3/v3-footer";
import type { Locale } from "@/lib/i18n/locales";
import { AboutBeliefsSection } from "./about-beliefs-section";
import { AboutHeroSection } from "./about-hero-section";
import { AboutJourneyTimeline } from "./about-journey-timeline";
import { AboutMissionEcosystemSection } from "./about-mission-ecosystem-section";
import { AboutPeopleClosingSection } from "./about-people-closing-section";
import { AboutStorySection } from "./about-story-section";

export function AboutPageView({ locale }: { locale: Locale }) {
  return (
    <div
      data-sx-v3-page="true"
      className="sx-v3-typography relative flex w-full flex-col overflow-x-clip bg-white text-[#0B1F33]"
    >
      <AboutHeroSection locale={locale} />
      <AboutStorySection locale={locale} />
      <AboutBeliefsSection locale={locale} />
      <AboutMissionEcosystemSection locale={locale} />
      <AboutJourneyTimeline locale={locale} />
      <AboutPeopleClosingSection locale={locale} />
      <V3Footer locale={locale} isHomeRoute={false} />
    </div>
  );
}
