import { BookOpen, Compass, Trophy } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";

const PILLARS = [
  { key: "discover", number: "01", icon: Compass },
  { key: "prepare", number: "02", icon: BookOpen },
  { key: "achieve", number: "03", icon: Trophy },
] as const;

export async function V3WhatIsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.whatIs" });

  return (
    <section
      id="what-is-scholarx"
      aria-labelledby="v3-what-is-heading"
      className="bg-white py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-3 text-start lg:col-span-5">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
              {t("eyebrow")}
            </span>
            <h2
              id="v3-what-is-heading"
              className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
            >
              {t("title")}
            </h2>
          </div>

          <div className="flex flex-col gap-4 text-start text-base leading-relaxed text-[#4A5D73] sm:text-[17px] lg:col-span-7 lg:pt-6">
            <p>{t("paragraph1")}</p>
            <p>{t("paragraph2")}</p>
          </div>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-14">
          {PILLARS.map(({ key, number, icon: Icon }) => (
            <li key={key}>
              <article className="sx-card-lift flex h-full flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-7 text-start shadow-[0_12px_36px_-22px_rgba(11,31,51,0.12)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#2596CE]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-[0.14em] text-slate-400 tabular-nums">
                    {number}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#0B1F33]">
                    {t(`pillars.${key}.title`)}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4A5D73] sm:text-[15px]">
                    {t(`pillars.${key}.body`)}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
