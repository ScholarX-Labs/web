import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ABOUT_MEDIA, ABOUT_PARTNERS } from "../about-view-model";
import { AboutSectionBand, AboutSectionHeader } from "./about-primitives";

export async function AboutStorySection({ locale }: { locale: Locale }) {
  const [tStory, tMovement] = await Promise.all([
    getTranslations({ locale, namespace: "about.ourStory" }),
    getTranslations({ locale, namespace: "about.movement" }),
  ]);

  return (
    <>
      <AboutSectionBand
        id="our-story"
        ariaLabelledBy="about-story-heading"
        surface="white"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="sx-photo-frame relative mx-auto aspect-[4/4.4] w-full max-w-[460px] overflow-hidden rounded-3xl bg-slate-100 shadow-[0_24px_60px_-24px_rgba(11,31,51,0.25)]">
              <Image
                src={ABOUT_MEDIA.founderPortrait.src}
                alt={tStory(ABOUT_MEDIA.founderPortrait.altKey)}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 40vw"
                className="sx-photo-zoom object-cover object-top"
              />
            </div>
          </div>

          <div className="flex flex-col items-start gap-5 text-start lg:col-span-7">
            <AboutSectionHeader
              id="about-story-heading"
              eyebrow={tStory("eyebrow")}
              title={tStory("title")}
            />
            <p className="max-w-xl text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
              {tStory("paragraph1")}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
              {tStory("paragraph2")}
            </p>
          </div>
        </div>
      </AboutSectionBand>

      <AboutSectionBand
        id="movement"
        ariaLabelledBy="about-movement-heading"
        surface="tinted"
      >
        <div className="flex max-w-4xl flex-col items-start gap-6 text-start">
          <AboutSectionHeader
            id="about-movement-heading"
            eyebrow={tMovement("eyebrow")}
            title={tMovement("title")}
          />

          <div className="flex max-w-3xl flex-col gap-4 text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
            <p>{tMovement("paragraph1")}</p>
            <p>{tMovement("paragraph2")}</p>
          </div>

          <ul
            aria-label={tMovement("partnersLabel")}
            className="flex flex-wrap gap-2.5 pt-2"
          >
            {ABOUT_PARTNERS.map((partner) => (
              <li
                key={partner.key}
                className="rounded-full border border-slate-200/90 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F33] shadow-[0_4px_14px_-6px_rgba(11,31,51,0.1)] sm:text-sm"
              >
                {tMovement(`partners.${partner.key}`)}
              </li>
            ))}
          </ul>
        </div>
      </AboutSectionBand>
    </>
  );
}
