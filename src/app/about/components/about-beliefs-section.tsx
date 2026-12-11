import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ABOUT_BELIEFS, ABOUT_ICON_REGISTRY } from "../about-view-model";
import {
  AboutFeatureCard,
  AboutSectionBand,
  AboutSectionHeader,
  AboutStatementCard,
} from "./about-primitives";

export async function AboutBeliefsSection({ locale }: { locale: Locale }) {
  const [tBeliefs, tMission] = await Promise.all([
    getTranslations({ locale, namespace: "about.beliefs" }),
    getTranslations({ locale, namespace: "about.missionVision" }),
  ]);

  return (
    <AboutSectionBand
      id="what-we-believe"
      ariaLabelledBy="about-beliefs-heading"
      surface="white"
    >
      <AboutSectionHeader
        id="about-beliefs-heading"
        eyebrow={tBeliefs("eyebrow")}
        title={tBeliefs("title")}
      />

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-12">
        {ABOUT_BELIEFS.map((belief) => {
          const Icon = ABOUT_ICON_REGISTRY[belief.icon];

          return (
            <AboutFeatureCard
              key={belief.key}
              indexLabel={belief.indexLabel}
              icon={<Icon className="size-5" aria-hidden="true" />}
              title={tBeliefs(`items.${belief.key}.title`)}
              body={tBeliefs(`items.${belief.key}.body`)}
            />
          );
        })}
      </div>

      <div
        id="mission-vision"
        className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-14"
      >
        <AboutStatementCard
          id="mission-vision-heading"
          variant="dark"
          eyebrow={tMission("missionEyebrow")}
          body={tMission("missionBody")}
        />
        <AboutStatementCard
          variant="light"
          eyebrow={tMission("visionEyebrow")}
          body={tMission("visionBody")}
        />
      </div>
    </AboutSectionBand>
  );
}
