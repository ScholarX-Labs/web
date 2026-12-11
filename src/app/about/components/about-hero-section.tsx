import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";

function delayStyle(ms: number): CSSProperties {
  return { "--sx-delay": `${ms}ms` } as CSSProperties;
}

export async function AboutHeroSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "about.hero" });

  return (
    <section
      id="about-hero"
      aria-labelledby="about-hero-heading"
      className="relative overflow-x-clip bg-white"
    >
      <div className="relative overflow-hidden rounded-b-[2rem] bg-[linear-gradient(126deg,#071A2B_0%,#0B2B42_42%,#145985_82%,#1F7FB0_100%)] text-white lg:rounded-b-[2.75rem]">
        {/* Ambient maritime lighting (zero violet) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 end-[8%] size-[420px] rounded-full bg-[radial-gradient(circle,rgba(56,178,238,0.28),transparent_65%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 start-[4%] size-[340px] rounded-full bg-[radial-gradient(circle,rgba(37,150,206,0.22),transparent_68%)] blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
          <div className="flex max-w-3xl flex-col items-start gap-6 text-start">
            <span
              style={delayStyle(0)}
              className="sx-hero-enter inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-100 backdrop-blur-md"
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#F5C542] shadow-[0_0_8px_rgba(245,197,66,0.9)]"
              />
              {t("eyebrow")}
            </span>

            <h1
              id="about-hero-heading"
              style={delayStyle(60)}
              className="sx-hero-enter font-display text-4xl font-black tracking-[-0.03em] leading-[1.06] text-white sm:text-5xl lg:text-[3.5rem]"
            >
              <span>{t("titlePrefix")}</span>
              <span className="relative inline-block pb-2">
                <span>{t("titleHighlight")}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 18"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-3.5 w-full"
                >
                  <path
                    d="M3 13.5C82 4.5 218 3.2 317 9.5"
                    stroke="#F5C542"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <div
              style={delayStyle(120)}
              className="sx-hero-enter flex max-w-2xl flex-col gap-3 text-base leading-relaxed text-sky-100/85 sm:text-[17px]"
            >
              <p>{t("lead")}</p>
              <p className="text-sky-100/75">{t("description")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
