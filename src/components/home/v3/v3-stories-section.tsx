import { ArrowRight, Star } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { V3TrackedLink } from "./v3-tracked-link";

const STORY_CARDS = [
  { key: "story1", avatarBg: "bg-[#176496]" },
  { key: "story2", avatarBg: "bg-[#2596CE]" },
  { key: "story3", avatarBg: "bg-[#5CB4DF]" },
] as const;

export async function V3StoriesSection({ locale }: { locale: Locale }) {
  const [tStories, tV3] = await Promise.all([
    getTranslations({ locale, namespace: "home.stories" }),
    getTranslations({ locale, namespace: "home.v3.stories.items" }),
  ]);

  return (
    <section
      id="student-stories"
      aria-labelledby="v3-stories-heading"
      className="bg-white py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-3 text-start">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
            {tStories("eyebrow")}
          </span>
          <h2
            id="v3-stories-heading"
            className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
          >
            {tStories("title")}
          </h2>
          <p className="text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
            {tStories("description")}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-12">
          {STORY_CARDS.map(({ key, avatarBg }) => (
            <figure
              key={key}
              className="sx-card-lift flex h-full flex-col justify-between gap-6 rounded-2xl border border-slate-200/80 bg-white p-7 text-start shadow-[0_12px_36px_-22px_rgba(11,31,51,0.12)]"
            >
              <div className="flex flex-col gap-4">
                <div
                  className="flex items-center gap-1 text-[#F5B82E]"
                  aria-hidden="true"
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="size-3.5 fill-current"
                      strokeWidth={1.5}
                    />
                  ))}
                </div>

                <blockquote className="text-sm leading-relaxed text-[#334E68] sm:text-[15px]">
                  &ldquo;{tV3(`${key}.quote`)}&rdquo;
                </blockquote>
              </div>

              <figcaption className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <span
                  aria-hidden="true"
                  className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${avatarBg}`}
                >
                  {tV3(`${key}.initials`)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0B1F33]">
                    {tV3(`${key}.name`)}
                  </p>
                  <p className="truncate text-xs text-[#4A5D73]">
                    {tV3(`${key}.program`)}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-8">
          <V3TrackedLink
            href={ROUTES.ABOUT}
            ctaId="v3_stories_see_more"
            ctaLabel={tStories("cta")}
            ctaPlacement="v3_stories"
            className="sx-btn group inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-[#0B1F33] shadow-xs hover:border-[#2596CE]/45 hover:text-[#1D7FB2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2596CE]"
          >
            <span>{tStories("cta")}</span>
            <ArrowRight
              className="size-4 transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
              aria-hidden="true"
            />
          </V3TrackedLink>
        </div>
      </div>
    </section>
  );
}
