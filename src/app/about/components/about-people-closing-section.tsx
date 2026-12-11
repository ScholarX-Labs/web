import Image from "next/image";
import { ArrowRight, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { V3TrackedLink } from "@/components/home/v3/v3-tracked-link";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import {
  ABOUT_MEDIA,
  getAboutCommunityBadgeMetric,
} from "../about-view-model";
import { AboutSectionBand, AboutSectionHeader } from "./about-primitives";

export async function AboutPeopleClosingSection({
  locale,
}: {
  locale: Locale;
}) {
  const [tPeople, tClosing] = await Promise.all([
    getTranslations({ locale, namespace: "about.people" }),
    getTranslations({ locale, namespace: "about.closing" }),
  ]);

  const badgeMetric = getAboutCommunityBadgeMetric(locale);

  return (
    <>
      <AboutSectionBand
        id="our-people"
        ariaLabelledBy="about-people-heading"
        surface="white"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="relative pb-4 sm:pe-4">
              <div className="sx-photo-frame relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-slate-100 shadow-[0_24px_60px_-24px_rgba(11,31,51,0.22)]">
                <Image
                  src={ABOUT_MEDIA.communityGroup.src}
                  alt={tPeople(ABOUT_MEDIA.communityGroup.altKey)}
                  fill
                  sizes="(max-width: 1023px) 100vw, 48vw"
                  className="sx-photo-zoom object-cover object-center"
                />
              </div>

              <div className="absolute bottom-0 end-2 z-10 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/96 px-4 py-3 text-start shadow-[0_18px_40px_-14px_rgba(11,31,51,0.2)] backdrop-blur-md sm:end-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#2596CE]">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-base font-extrabold tracking-tight text-[#0B1F33] tabular-nums">
                    {badgeMetric.formattedValue}
                  </span>
                  <span className="block text-xs font-medium text-[#4A5D73]">
                    {tPeople("badgeLabel")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start gap-5 text-start lg:col-span-6">
            <AboutSectionHeader
              id="about-people-heading"
              eyebrow={tPeople("eyebrow")}
              title={tPeople("title")}
            />
            <p className="max-w-xl text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
              {tPeople("paragraph2")}
            </p>
          </div>
        </div>
      </AboutSectionBand>

      <section
        id="journey-continues"
        aria-labelledby="about-closing-heading"
        className="bg-white px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(108deg,#115887_0%,#2481B8_52%,#69BBE2_100%)] px-6 py-14 text-center text-white shadow-[0_28px_64px_-22px_rgba(17,88,135,0.45)] sm:px-12 md:py-20">
            <svg
              aria-hidden="true"
              viewBox="0 0 220 220"
              fill="none"
              className="pointer-events-none absolute -bottom-10 -start-10 size-56 text-white/[0.1]"
            >
              <path
                d="M36 36L184 184M184 36L36 184"
                stroke="currentColor"
                strokeWidth="36"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-5">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-100/90">
                {tClosing("eyebrow")}
              </span>
              <h2
                id="about-closing-heading"
                className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-white sm:text-4xl lg:text-[2.5rem]"
              >
                {tClosing("title")}
              </h2>
              <p className="text-base font-medium text-white/90 sm:text-lg">
                {tClosing("subtitle")}
              </p>

              <div className="pt-2">
                <V3TrackedLink
                  href={ROUTES.OPPORTUNITIES}
                  ctaId="about_closing_explore"
                  ctaLabel={tClosing("cta")}
                  ctaPlacement="about_closing"
                  className="sx-btn group inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#145985] shadow-[0_14px_30px_-10px_rgba(7,26,43,0.35)] hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-base"
                >
                  <span>{tClosing("cta")}</span>
                  <ArrowRight
                    className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                    aria-hidden="true"
                  />
                </V3TrackedLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
