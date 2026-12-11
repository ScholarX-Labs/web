import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ABOUT_TIMELINE_MILESTONES } from "../about-view-model";
import {
  AboutSectionBand,
  AboutSectionHeader,
  AboutTimelineRow,
} from "./about-primitives";

export async function AboutJourneyTimeline({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "about.journey" });

  return (
    <AboutSectionBand
      id="our-journey"
      ariaLabelledBy="about-journey-heading"
      surface="white"
    >
      <AboutSectionHeader
        id="about-journey-heading"
        eyebrow={t("eyebrow")}
        title={t("title")}
      />

      <ol className="mt-10 max-w-3xl lg:mt-12">
        {ABOUT_TIMELINE_MILESTONES.map((milestone, index) => (
          <AboutTimelineRow
            key={milestone.key}
            period={t(`milestones.${milestone.key}.period`)}
            description={t(`milestones.${milestone.key}.description`)}
            tone={milestone.tone}
            isLast={index === ABOUT_TIMELINE_MILESTONES.length - 1}
          />
        ))}
      </ol>
    </AboutSectionBand>
  );
}
