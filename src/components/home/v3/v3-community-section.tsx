import Image from "next/image";
import { ArrowRight, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { V3TrackedLink } from "./v3-tracked-link";

const TOPIC_KEYS = [
  "workshops",
  "talks",
  "networking",
  "partnerSessions",
] as const;

export async function V3CommunitySection({
  locale,
  destination,
}: {
  locale: Locale;
  destination: string;
}) {
  const [tCommunity, tV3] = await Promise.all([
    getTranslations({ locale, namespace: "home.community" }),
    getTranslations({ locale, namespace: "home.v3.community" }),
  ]);

  return (
    <section
      id="community"
      aria-labelledby="v3-community-heading"
      className="bg-white py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Photo + Floating Community Badge */}
          <div className="lg:col-span-6">
            <div className="relative pb-4 sm:pe-4">
              <div className="sx-photo-frame relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-slate-100 shadow-[0_24px_60px_-24px_rgba(11,31,51,0.22)]">
                <Image
                  src="/about/img-2.png"
                  alt={tV3("imageAlt")}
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
                    {tV3("badgeValue")}
                  </span>
                  <span className="block text-xs font-medium text-[#4A5D73]">
                    {tV3("badgeLabel")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Editorial Copy */}
          <div className="flex flex-col items-start gap-5 text-start lg:col-span-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
              {tCommunity("eyebrow")}
            </span>
            <h2
              id="v3-community-heading"
              className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
            >
              {tCommunity("title")}
            </h2>
            <p className="text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
              {tCommunity("paragraph1")}
            </p>
            <p className="text-base leading-relaxed text-[#4A5D73]">
              {tCommunity("paragraph2")}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {TOPIC_KEYS.map((key) => (
                <span
                  key={key}
                  className="rounded-full border border-[#2596CE]/20 bg-[#EDF7FD] px-3.5 py-1.5 text-xs font-semibold text-[#1A73A4]"
                >
                  {tV3(`topics.${key}`)}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <V3TrackedLink
                href={destination}
                external
                ctaId="v3_community_sessions"
                ctaLabel={tCommunity("cta")}
                ctaPlacement="v3_community"
                className="sx-btn group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2596CE] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,150,206,0.75)] hover:bg-[#1D7FB2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
              >
                <span>{tCommunity("cta")}</span>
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
  );
}
