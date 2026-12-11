import Image from "next/image";
import { ArrowRight, Calendar, Users } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import type { SiteContentConfig } from "@/config/site-content";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { V3TrackedLink } from "./v3-tracked-link";

export async function V3SummitSection({
  locale,
  summit,
}: {
  locale: Locale;
  summit: SiteContentConfig["summit"];
}) {
  const [tSummit, tV3, format] = await Promise.all([
    getTranslations({ locale, namespace: "home.summit" }),
    getTranslations({ locale, namespace: "home.v3.summit" }),
    getFormatter({ locale }),
  ]);

  const summitDate = new Date(`${summit.isoDate}T00:00:00Z`);
  const formattedDate = format.dateTime(summitDate, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section
      id="summit"
      aria-labelledby="v3-summit-heading"
      className="bg-white py-12 lg:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(125deg,#071A2B_0%,#0C2F4A_52%,#145480_100%)] p-7 text-white shadow-[0_32px_70px_-24px_rgba(7,26,43,0.48)] sm:p-11 lg:p-14">
          {/* Subtle geometric X watermark in top-end background */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 220"
            fill="none"
            className="pointer-events-none absolute -end-10 -top-10 size-64 text-white/[0.06]"
          >
            <path
              d="M36 36L184 184M184 36L36 184"
              stroke="currentColor"
              strokeWidth="34"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="flex flex-col items-start gap-5 text-start lg:col-span-7">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F5C542]">
                {tSummit("eyebrow")}
              </span>
              <h2
                id="v3-summit-heading"
                className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-white sm:text-4xl lg:text-[2.65rem]"
              >
                {tSummit("title")}
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-sky-100/80 sm:text-[17px]">
                {tSummit("paragraph1")}
              </p>
              <p className="max-w-xl text-base leading-relaxed text-sky-100/75">
                {tSummit("paragraph2")}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3.5 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-md">
                  <Calendar
                    className="size-3.5 text-[#F5C542]"
                    aria-hidden="true"
                  />
                  <span>
                    {tSummit("editionLabel", { edition: summit.edition })} ·{" "}
                    <time dateTime={summit.isoDate}>{formattedDate}</time>
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3.5 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-md tabular-nums">
                  <Users
                    className="size-3.5 text-sky-300"
                    aria-hidden="true"
                  />
                  <span>
                    {tV3("lastEditionPill", {
                      students: summit.lastEdition.students.toLocaleString(
                        locale === "ar" ? "ar-EG" : "en-US",
                      ),
                      speakers: summit.lastEdition.speakers.toLocaleString(
                        locale === "ar" ? "ar-EG" : "en-US",
                      ),
                    })}
                  </span>
                </span>
              </div>

              <div className="pt-2">
                <V3TrackedLink
                  href={ROUTES.SUMMIT}
                  ctaId="v3_summit_learn_more"
                  ctaLabel={tSummit("cta")}
                  ctaPlacement="v3_summit"
                  className="sx-btn group inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-white/[0.12] px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-md hover:border-white/40 hover:bg-white/[0.2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{tSummit("cta")}</span>
                  <ArrowRight
                    className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                    aria-hidden="true"
                  />
                </V3TrackedLink>
              </div>
            </div>

            {/* Right Summit Stage Photo */}
            <div className="lg:col-span-5">
              <div className="sx-photo-frame relative aspect-[4/3.1] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#092033] shadow-[0_24px_60px_-18px_rgba(4,14,24,0.7)]">
                <Image
                  src="/home-page/home-feature.jpg"
                  alt={tSummit("imageAlt")}
                  fill
                  sizes="(max-width: 1023px) 100vw, 40vw"
                  className="sx-photo-zoom object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
