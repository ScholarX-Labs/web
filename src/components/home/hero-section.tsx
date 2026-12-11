import type { CSSProperties } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { CtaGroup } from "@/components/marketing";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";

function delayStyle(ms: number): CSSProperties {
  return { "--sx-delay": `${ms}ms` } as CSSProperties;
}

export async function HeroSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.hero" });

  const titleText = t("title").trim();
  const titleWords = titleText.split(" ");
  const highlightedWord =
    titleWords.length > 1 ? titleWords[titleWords.length - 1] : null;
  const leadingWords =
    titleWords.length > 1 ? titleWords.slice(0, -1).join(" ") : titleText;

  return (
    <section
      id="hero"
      aria-labelledby="home-hero-heading"
      className="relative flex min-h-[calc(100svh-64px)] lg:min-h-[calc(100svh-72px)] w-full items-center overflow-x-clip border-b border-border/50 bg-[linear-gradient(180deg,#FAFBFD_0%,#F1F8FD_100%)] py-10 sm:py-12 lg:py-14 dark:bg-[linear-gradient(180deg,#070B16_0%,#0B1328_100%)]"
    >
      {/* Subtle architectural grid & ambient brand glow (zero violet) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(26,43,73,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(26,43,73,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_60%,transparent_100%)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-[10%] size-[420px] rounded-full bg-[radial-gradient(circle,rgba(51,153,204,0.16),transparent_65%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 end-[5%] size-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,106,58,0.12),transparent_68%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-6 text-start lg:col-span-6">
            <span
              style={delayStyle(0)}
              className="sx-hero-enter sx-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-hero-blue-text)] dark:text-sky-300"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[var(--color-hero-orange)] shadow-[0_0_8px_rgba(255,106,58,0.85)]"
              />
              {t("eyebrow")}
            </span>

            <h1
              id="home-hero-heading"
              style={delayStyle(60)}
              className="sx-hero-enter text-[2.5rem] font-extrabold tracking-[-0.03em] leading-[1.04] text-[var(--color-hero-heading)] sm:text-5xl lg:text-[4rem] xl:text-[4.35rem] dark:text-white"
            >
              {leadingWords}{" "}
              {highlightedWord ? (
                <span className="relative inline-block">
                  <span className="bg-[linear-gradient(135deg,#1c6ea0_0%,#3399cc_52%,#e05a2b_100%)] bg-clip-text text-transparent dark:from-sky-300 dark:via-cyan-200 dark:to-[#ff8b66]">
                    {highlightedWord}
                  </span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -bottom-1.5 h-[5px] rounded-full bg-gradient-to-r from-[var(--color-hero-blue)] to-[var(--color-hero-orange)] opacity-85"
                  />
                </span>
              ) : null}
            </h1>

            <p
              style={delayStyle(120)}
              className="sx-hero-enter text-lg font-semibold tracking-tight text-foreground/90 sm:text-2xl"
            >
              {t("subtitle")}
            </p>

            <p
              style={delayStyle(180)}
              className="sx-hero-enter max-w-xl text-base leading-relaxed text-[var(--color-hero-body)] sm:text-lg dark:text-slate-300"
            >
              {t("description")}
            </p>

            <div
              style={delayStyle(240)}
              className="sx-hero-enter w-full pt-2 sm:w-auto"
            >
              <CtaGroup
                brandGradient
                primary={{
                  label: t("primaryCta"),
                  href: ROUTES.OPPORTUNITIES,
                  ctaId: "home_hero_explore",
                  ctaPlacement: "home_hero",
                }}
                secondary={{
                  label: t("secondaryCta"),
                  href: ROUTES.AI_SEARCH,
                  ctaId: "home_hero_ai_search",
                  ctaPlacement: "home_hero",
                }}
                className="w-full sm:w-auto"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto w-full max-w-[500px] lg:max-w-[520px]">
              {/* Studio ambient halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_30%_20%,rgba(51,153,204,0.22),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(255,106,58,0.16),transparent_60%)] blur-2xl"
              />
              <div className="sx-photo-bezel relative rounded-[2rem] p-2.5">
                <div className="relative aspect-[4/5] max-h-[640px] w-full overflow-hidden rounded-[1.45rem] bg-muted dark:bg-[#0D182F]">
                  <div className="sx-hero-media-settle relative h-full w-full">
                    <Image
                      src="/home-page/hero1.png"
                      alt={t("imageAlt")}
                      fill
                      priority
                      sizes="(max-width: 1023px) 100vw, 50vw"
                      className="object-cover object-center"
                    />
                  </div>

                  {/* Subtle specular edge highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[1.45rem] ring-1 ring-inset ring-white/25 dark:ring-white/10"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
