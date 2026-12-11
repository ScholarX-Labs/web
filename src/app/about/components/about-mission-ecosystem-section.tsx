import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import {
  ABOUT_ECOSYSTEM_PILLARS,
  ABOUT_ICON_REGISTRY,
} from "../about-view-model";
import {
  AboutFeatureCard,
  AboutSectionBand,
  AboutSectionHeader,
} from "./about-primitives";

export async function AboutMissionEcosystemSection({
  locale,
}: {
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "about.building" });

  return (
    <AboutSectionBand
      id="what-we-are-building"
      ariaLabelledBy="building-heading"
      surface="tinted"
    >
      <AboutSectionHeader
        id="building-heading"
        eyebrow={t("eyebrow")}
        title={t("title")}
      />

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-12">
        {ABOUT_ECOSYSTEM_PILLARS.map((pillar) => {
          const Icon = ABOUT_ICON_REGISTRY[pillar.icon];

          return (
            <AboutFeatureCard
              key={pillar.key}
              icon={<Icon className="size-5" aria-hidden="true" />}
              title={t(`pillars.${pillar.key}.title`)}
              body={t(`pillars.${pillar.key}.body`)}
            />
          );
        })}
      </div>
    </AboutSectionBand>
  );
}
