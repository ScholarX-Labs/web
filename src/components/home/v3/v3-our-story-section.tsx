import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { V3TrackedLink } from "./v3-tracked-link";

export async function V3OurStorySection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.ourStory" });

  return (
    <section
      id="our-story"
      aria-labelledby="v3-our-story-heading"
      className="bg-[#EDF7FD] py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Editorial Story Column */}
          <div className="flex flex-col items-start gap-5 text-start lg:col-span-7">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
              {t("eyebrow")}
            </span>
            <h2
              id="v3-our-story-heading"
              className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
            >
              {t("title")}
            </h2>

            <blockquote className="py-1 font-display text-xl font-extrabold tracking-tight leading-snug text-[#0B1F33] sm:text-2xl">
              &ldquo;{t("quote")}&rdquo;
            </blockquote>

            <p className="max-w-xl text-base leading-relaxed text-[#4A5D73]">
              {t("paragraph1")}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-[#4A5D73]">
              {t("paragraph2")}
            </p>

            <div className="pt-2">
              <V3TrackedLink
                href={ROUTES.ABOUT}
                ctaId="v3_story_read_more"
                ctaLabel={t("cta")}
                ctaPlacement="v3_our_story"
                className="sx-btn group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2596CE] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,150,206,0.75)] hover:bg-[#1D7FB2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
              >
                <span>{t("cta")}</span>
                <ArrowRight
                  className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                  aria-hidden="true"
                />
              </V3TrackedLink>
            </div>
          </div>

          {/* Right Portrait Card */}
          <div className="lg:col-span-5">
            <div className="sx-photo-frame relative mx-auto aspect-[4/4.5] w-full max-w-[460px] overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_-24px_rgba(11,31,51,0.28)]">
              <Image
                src="/about/founder-1.png"
                alt={t("photoAlts.exchange")}
                fill
                sizes="(max-width: 1023px) 100vw, 40vw"
                className="sx-photo-zoom object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
