import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { V3TrackedLink } from "./v3-tracked-link";

export async function V3FinalCTASection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.finalCta" });

  return (
    <section
      id="get-started"
      aria-labelledby="v3-final-cta-heading"
      className="bg-white px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(108deg,#115887_0%,#2481B8_52%,#69BBE2_100%)] px-6 py-14 text-center text-white shadow-[0_28px_64px_-22px_rgba(17,88,135,0.45)] sm:px-12 md:py-20">
          {/* Subtle X geometric watermark */}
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

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-6">
            <h2
              id="v3-final-cta-heading"
              className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-white sm:text-4xl lg:text-[2.65rem]"
            >
              {t("title")}
            </h2>
            <p className="text-base font-medium text-white/90 sm:text-lg">
              {t("subtitle")}
            </p>

            <div className="pt-2">
              <V3TrackedLink
                href={ROUTES.OPPORTUNITIES}
                ctaId="v3_bottom_cta"
                ctaLabel={t("cta")}
                ctaPlacement="v3_footer_cta"
                className="sx-btn group inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#145985] shadow-[0_14px_30px_-10px_rgba(7,26,43,0.35)] hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-base"
              >
                <span>{t("cta")}</span>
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
