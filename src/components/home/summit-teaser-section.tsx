import Image from "next/image";
import { Calendar } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { CtaGroup, SectionHeading } from "@/components/marketing";
import type { SiteContentConfig } from "@/config/site-content";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { SpectrumBeamBand } from "./motion/scroll-moments";

export async function SummitTeaserSection({
  locale,
  summit,
}: {
  locale: Locale;
  summit: SiteContentConfig["summit"];
}) {
  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: "home.summit" }),
    getFormatter({ locale }),
  ]);

  const summitDate = new Date(`${summit.isoDate}T00:00:00Z`);
  const formattedDate = format.dateTime(summitDate, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const formattedDay = format.dateTime(summitDate, {
    day: "2-digit",
    timeZone: "UTC",
  });
  const formattedMonthYear = format.dateTime(summitDate, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <SpectrumBeamBand className="bg-[var(--color-surface-dark)] text-white">
      <section
        id="summit"
        aria-labelledby="summit-heading"
        className="relative overflow-hidden py-16 md:py-24"
      >
        {/* Pure CSS directional stage glow (no duplicate backdrop image) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(51,153,204,0.22),transparent_48%),radial-gradient(circle_at_15%_85%,rgba(255,106,58,0.14),transparent_45%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col items-start gap-6 text-start lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-semibold text-sky-200 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[var(--color-hero-orange)] shadow-[0_0_8px_rgba(255,106,58,0.9)]"
              />
              <Calendar className="size-4 shrink-0" aria-hidden="true" />
              <span>{t("editionLabel", { edition: summit.edition })}</span>
              <span aria-hidden="true">&middot;</span>
              <time dateTime={summit.isoDate}>{formattedDate}</time>
            </div>

            <SectionHeading
              id="summit-heading"
              eyebrow={t("eyebrow")}
              title={t("title")}
              description={t("paragraph1")}
              inverted
            />

            <p className="max-w-2xl text-base leading-relaxed text-white/75">
              {t("paragraph2")}
            </p>

            <CtaGroup
              primary={{
                label: t("cta"),
                href: ROUTES.SUMMIT,
                ctaId: "home_summit_learn_more",
                ctaPlacement: "home_summit",
              }}
              inverted
              className="w-full pt-1 sm:w-auto"
            />
          </div>

          <div className="lg:col-span-5">
            <div className="sx-glass-dark overflow-hidden rounded-[1.75rem] p-2.5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.25rem] bg-[#0D182F]">
                <Image
                  src="/home-page/home-feature.jpg"
                  alt={t("imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-3.5 pb-2 pt-3.5 text-start">
                <div className="flex flex-col">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
                    {t("editionLabel", { edition: summit.edition })}
                  </span>
                  <span className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-white/75">
                    {formattedMonthYear}
                  </span>
                </div>
                <span className="rounded-2xl bg-white/[0.07] px-4 py-2 text-4xl font-extrabold tracking-tight tabular-nums text-white ring-1 ring-inset ring-white/12 sm:text-5xl">
                  {formattedDay}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SpectrumBeamBand>
  );
}
