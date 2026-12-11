import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { V3TrackedLink } from "./v3-tracked-link";

const PREPARE_CARDS = [
  {
    key: "bootcamp",
    badgeKey: "bootcampBadge",
    href: ROUTES.BOOTCAMP,
    imageSrc: "/about/founder-2.png",
    objectClass: "object-cover object-top",
    ctaId: "v3_prepare_bootcamp",
  },
  {
    key: "workshops",
    badgeKey: "workshopsBadge",
    href: ROUTES.COURSES,
    imageSrc: "/about/img-students.png",
    objectClass: "object-cover object-left-bottom scale-[1.12] origin-bottom-left",
    ctaId: "v3_prepare_learning",
  },
] as const;

export async function V3PrepareSection({ locale }: { locale: Locale }) {
  const [tPrepare, tV3] = await Promise.all([
    getTranslations({ locale, namespace: "home.prepare" }),
    getTranslations({ locale, namespace: "home.v3.prepare" }),
  ]);

  return (
    <section
      id="prepare"
      aria-labelledby="v3-prepare-heading"
      className="bg-white py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-3 text-start">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
            {tPrepare("eyebrow")}
          </span>
          <h2
            id="v3-prepare-heading"
            className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
          >
            {tPrepare("title")}
          </h2>
          <p className="text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
            {tPrepare("description")}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:mt-12">
          {PREPARE_CARDS.map((card) => (
            <article
              key={card.key}
              className="sx-photo-frame sx-card-lift flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_14px_40px_-24px_rgba(11,31,51,0.14)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                <Image
                  src={card.imageSrc}
                  alt={tPrepare(`cards.${card.key}.title`)}
                  fill
                  sizes="(max-width: 767px) 100vw, 48vw"
                  className={`sx-photo-zoom ${card.objectClass}`}
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-6 p-6 text-start sm:p-8">
                <div className="flex flex-col items-start gap-3">
                  <span className="rounded-full bg-[#E6F4FC] px-3 py-1 text-[11px] font-semibold text-[#1A73A4]">
                    {tV3(card.badgeKey)}
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33]">
                    {tPrepare(`cards.${card.key}.title`)}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4A5D73] sm:text-[15px]">
                    {tPrepare(`cards.${card.key}.body`)}
                  </p>
                </div>

                <div>
                  <V3TrackedLink
                    href={card.href}
                    ctaId={card.ctaId}
                    ctaLabel={tPrepare(`cards.${card.key}.cta`)}
                    ctaPlacement="v3_prepare"
                    className="sx-btn group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2596CE] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,150,206,0.72)] hover:bg-[#1D7FB2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
                  >
                    <span>{tPrepare(`cards.${card.key}.cta`)}</span>
                    <ArrowRight
                      className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                      aria-hidden="true"
                    />
                  </V3TrackedLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
