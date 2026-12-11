import { getTranslations } from "next-intl/server";
import { CtaGroup, SectionHeading } from "@/components/marketing";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";

export async function HomeCTASection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.finalCta" });

  return (
    <section
      id="get-started"
      aria-labelledby="home-final-cta-heading"
      className="relative overflow-hidden bg-white px-4 py-16 sm:px-6 md:py-24 dark:bg-background"
    >
      <div className="mx-auto max-w-6xl">
        <div className="relative">
          {/* Ambient ScholarX Blue Glow behind Primary Card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-[radial-gradient(circle_at_50%_50%,rgba(51,153,204,0.34),transparent_65%)] blur-2xl"
          />

          <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--color-hero-blue)_0%,var(--color-hero-blue-dark)_62%,var(--color-scholar-blue-dark)_100%)] px-6 py-14 text-center text-white shadow-[0_28px_70px_-22px_rgba(13,127,179,0.55)] ring-1 ring-inset ring-white/25 sm:px-12 md:py-20">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.22),transparent_60%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000_30%,transparent_100%)]"
            />

            <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-7">
              <SectionHeading
                id="home-final-cta-heading"
                title={t("title")}
                description={
                  <span className="text-white/95">{t("subtitle")}</span>
                }
                align="center"
                inverted
              />

              <CtaGroup
                primary={{
                  label: t("cta"),
                  href: ROUTES.OPPORTUNITIES,
                  ctaId: "home_bottom_cta",
                  ctaPlacement: "home_footer_cta",
                }}
                align="center"
                inverted
                className="w-full sm:w-auto"
              />

              <div className="pt-2 text-sm text-white/90">
                <p className="font-semibold text-white">{t("brandName")}</p>
                <p>{t("brandTagline")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
