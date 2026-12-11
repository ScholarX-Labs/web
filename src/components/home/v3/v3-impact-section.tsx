import { getTranslations } from "next-intl/server";
import type { ImpactMetricConfig } from "@/config/site-content";
import type { Locale } from "@/lib/i18n/locales";
import { V3StatCounter } from "./v3-stat-counter";

export async function V3ImpactSection({
  locale,
  metrics,
}: {
  locale: Locale;
  metrics: readonly ImpactMetricConfig[];
}) {
  const [tImpact, tV3] = await Promise.all([
    getTranslations({ locale, namespace: "home.impact" }),
    getTranslations({ locale, namespace: "home.v3.impact" }),
  ]);

  return (
    <section
      id="impact"
      aria-labelledby="v3-impact-heading"
      className="bg-[#EDF7FD] py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-3 text-start">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
            {tImpact("eyebrow")}
          </span>
          <h2
            id="v3-impact-heading"
            className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
          >
            {tV3("title")}
          </h2>
          <p className="text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
            {tImpact("paragraph1")} {tImpact("paragraph2")}
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {metrics.map((metric) => (
            <li key={metric.id}>
              <div className="sx-card-lift flex h-full flex-col justify-between gap-3 rounded-2xl border border-slate-200/75 bg-white p-6 text-start shadow-[0_12px_32px_-20px_rgba(11,31,51,0.12)] sm:p-7">
                <p className="font-display text-4xl font-black tracking-[-0.03em] text-[#2393CC]">
                  <V3StatCounter
                    value={metric.value}
                    suffix={metric.suffix}
                    locale={locale}
                  />
                </p>
                <p className="text-xs leading-relaxed text-[#4A5D73] sm:text-[13px]">
                  {tImpact(`metrics.${metric.id}`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
