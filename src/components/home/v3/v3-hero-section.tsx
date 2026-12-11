import type { CSSProperties } from "react";
import Image from "next/image";
import { ArrowRight, Globe2, Sparkles, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { V3TrackedLink } from "./v3-tracked-link";

function delayStyle(ms: number): CSSProperties {
  return { "--sx-delay": `${ms}ms` } as CSSProperties;
}

const AVATAR_MONOGS = [
  { label: "YM", bg: "bg-[#2596CE]" },
  { label: "SA", bg: "bg-[#0F4C75]" },
  { label: "KH", bg: "bg-[#3EB0E5]" },
  { label: "AN", bg: "bg-[#1A6B9C]" },
] as const;

export async function V3HeroSection({ locale }: { locale: Locale }) {
  const [tHero, tV3] = await Promise.all([
    getTranslations({ locale, namespace: "home.hero" }),
    getTranslations({ locale, namespace: "home.v3.hero" }),
  ]);

  const titleWords = tHero("title").trim().split(/\s+/);
  const leadingWords =
    titleWords.length > 1 ? titleWords.slice(0, -1) : titleWords;
  const finalWord =
    titleWords.length > 1 ? titleWords[titleWords.length - 1] : null;

  return (
    <section
      id="hero"
      aria-labelledby="v3-hero-heading"
      className="relative overflow-x-clip bg-white"
    >
      <div className="relative overflow-hidden rounded-b-[2rem] bg-[linear-gradient(126deg,#071A2B_0%,#0B2B42_42%,#145985_82%,#1F7FB0_100%)] text-white lg:rounded-b-[2.75rem]">
        {/* Ambient maritime lighting & subtle dot texture (zero violet) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 end-[8%] size-[420px] rounded-full bg-[radial-gradient(circle,rgba(56,178,238,0.28),transparent_65%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 start-[4%] size-[360px] rounded-full bg-[radial-gradient(circle,rgba(37,150,206,0.22),transparent_68%)] blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy Column */}
            <div className="flex flex-col items-start gap-6 text-start lg:col-span-6">
              <span
                style={delayStyle(0)}
                className="sx-hero-enter inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-100 backdrop-blur-md"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#F5C542] shadow-[0_0_8px_rgba(245,197,66,0.9)]"
                />
                {tHero("eyebrow")}
              </span>

              <h1
                id="v3-hero-heading"
                style={delayStyle(60)}
                className="sx-hero-enter font-display text-[2.75rem] font-black tracking-[-0.03em] leading-[1.03] text-white sm:text-6xl lg:text-[4.15rem] xl:text-[4.5rem]"
              >
                {leadingWords.map((word) => (
                  <span key={word} className="block">
                    {word}
                  </span>
                ))}
                {finalWord ? (
                  <span className="relative inline-block pb-2">
                    <span>{finalWord}</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 260 18"
                      fill="none"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-3.5 w-full"
                    >
                      <path
                        d="M3 13.5C68 4.5 178 3.2 257 9.5"
                        stroke="#F5C542"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                ) : null}
              </h1>

              <p
                style={delayStyle(120)}
                className="sx-hero-enter max-w-lg text-base leading-relaxed text-sky-100/80 sm:text-[17px]"
              >
                {tHero("description")}
              </p>

              <div
                style={delayStyle(180)}
                className="sx-hero-enter flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
              >
                <V3TrackedLink
                  href={ROUTES.OPPORTUNITIES}
                  ctaId="v3_hero_explore"
                  ctaLabel={tHero("primaryCta")}
                  ctaPlacement="v3_hero"
                  className="sx-btn group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2596CE] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_32px_-12px_rgba(37,150,206,0.85)] hover:bg-[#1D7FB2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
                >
                  <span>{tHero("primaryCta")}</span>
                  <ArrowRight
                    className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                    aria-hidden="true"
                  />
                </V3TrackedLink>

                <V3TrackedLink
                  href={ROUTES.AI_SEARCH}
                  ctaId="v3_hero_ai_search"
                  ctaLabel={tHero("secondaryCta")}
                  ctaPlacement="v3_hero"
                  className="sx-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/22 bg-white/[0.08] px-6 py-3 text-sm font-semibold text-white backdrop-blur-md hover:border-white/35 hover:bg-white/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
                >
                  <Sparkles
                    className="size-4 text-[#F5C542]"
                    aria-hidden="true"
                  />
                  <span>{tHero("secondaryCta")}</span>
                </V3TrackedLink>
              </div>

              <div
                style={delayStyle(240)}
                className="sx-hero-enter flex flex-wrap items-center gap-3 pt-2"
              >
                <div className="flex -space-x-2 rtl:space-x-reverse">
                  {AVATAR_MONOGS.map((item) => (
                    <span
                      key={item.label}
                      aria-hidden="true"
                      className={`inline-flex size-8 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-[#0C314D] ${item.bg}`}
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
                <p className="text-xs font-medium text-sky-100/80 sm:text-[13px]">
                  {tV3("socialProof")}
                </p>
              </div>
            </div>

            {/* Right Editorial Photo Collage */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto w-full max-w-[500px] pb-8 pt-4 sm:px-6 lg:max-w-[540px]">
                {/* Main Photo Card */}
                <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#0A253B] shadow-[0_32px_70px_-20px_rgba(4,14,24,0.68)]">
                  <div className="sx-hero-media-settle relative h-full w-full">
                    <Image
                      src="/about/img-3.png"
                      alt={tV3("mainImageAlt")}
                      fill
                      priority
                      sizes="(max-width: 1023px) 100vw, 48vw"
                      className="object-cover object-center"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071A2B]/35 via-transparent to-transparent"
                  />
                </div>

                {/* Floating Top-Start Featured Opportunity Card */}
                <V3TrackedLink
                  href={`${ROUTES.OPPORTUNITIES}?q=Erasmus`}
                  ctaId="v3_hero_featured_card"
                  ctaLabel={tV3("featuredTitle")}
                  ctaPlacement="v3_hero"
                  className="sx-card-lift absolute start-2 top-0 z-20 flex max-w-[225px] items-start gap-2.5 rounded-2xl bg-white/96 p-3.5 text-start text-[#0B1F33] shadow-[0_22px_48px_-14px_rgba(4,14,24,0.48)] ring-1 ring-slate-900/5 backdrop-blur-md sm:-start-2 sm:top-6 sm:max-w-[245px]"
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#2596CE]">
                    <Globe2 className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#2596CE]">
                      {tV3("featuredTag")}
                    </span>
                    <span className="mt-0.5 block text-xs font-bold leading-snug text-[#0B1F33]">
                      {tV3("featuredTitle")}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#4A5D73]">
                      {tV3("featuredMeta")}
                    </span>
                  </div>
                </V3TrackedLink>

                {/* Secondary Inset Framed Stage Photo */}
                <div className="absolute bottom-2 start-2 z-20 w-[45%] max-w-[210px] overflow-hidden rounded-2xl border-2 border-white/85 bg-[#0A253B] shadow-[0_24px_50px_-14px_rgba(4,14,24,0.6)] sm:bottom-0 sm:start-2">
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src="/about/img-1.png"
                      alt={tV3("insetImageAlt")}
                      fill
                      sizes="210px"
                      className="object-cover object-center"
                    />
                  </div>
                </div>

                {/* Bottom-End Reach Stat Badge */}
                <div className="absolute bottom-0 end-2 z-20 flex items-center gap-3 rounded-2xl bg-white/96 px-3.5 py-2.5 text-start shadow-[0_22px_48px_-14px_rgba(4,14,24,0.48)] ring-1 ring-slate-900/5 backdrop-blur-md sm:bottom-2 sm:end-0 sm:px-4 sm:py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#2596CE] text-white">
                    <Users className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block text-sm font-extrabold tracking-tight text-[#0B1F33] tabular-nums">
                      {tV3("reachValue")}
                    </span>
                    <span className="block text-[11px] font-medium text-[#4A5D73]">
                      {tV3("reachLabel")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
