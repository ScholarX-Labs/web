import Image from "next/image";
import { getTranslations } from "next-intl/server";
import {
  CtaGroup,
  SectionHeading,
  SectionShell,
} from "@/components/marketing";
import type { Locale } from "@/lib/i18n/locales";
import { ROUTES } from "@/lib/routes";
import { StatementReveal } from "./motion/scroll-moments";

const STORY_PHOTOS = [
  {
    key: "exchange",
    src: "/about/founder-1.png",
    objectPosition: "50% 20%",
  },
  {
    key: "harvard",
    src: "/about/founder-2.png",
    objectPosition: "50% 20%",
  },
  {
    key: "mit",
    src: "/about/founder-3.png",
    objectPosition: "50% 25%",
  },
] as const;

export async function OurStorySection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.ourStory" });

  return (
    <SectionShell
      id="our-story"
      ariaLabelledBy="our-story-heading"
      containerWidth="wide"
      className="border-b border-border/50 bg-[var(--color-surface-subtle)] dark:bg-muted/20"
    >
      <div className="flex flex-col items-start gap-8 text-start">
        <SectionHeading
          id="our-story-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
        />

        <div className="relative ps-6">
          <span
            aria-hidden="true"
            className="absolute inset-y-1 start-0 w-1 rounded-full bg-gradient-to-b from-[var(--color-hero-blue)] to-[var(--color-hero-orange)]"
          />
          <StatementReveal
            text={t("quote")}
            className="max-w-4xl text-2xl font-bold tracking-tight leading-snug text-[var(--color-hero-heading)] sm:text-3xl lg:text-4xl dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 text-base leading-relaxed text-muted-foreground sm:text-lg md:grid-cols-2">
          <p>{t("paragraph1")}</p>
          <p>{t("paragraph2")}</p>
        </div>

        <CtaGroup
          primary={{
            label: t("cta"),
            href: ROUTES.ABOUT,
            ctaId: "home_story_read_more",
            ctaPlacement: "home_our_story",
          }}
          className="w-full pt-1 sm:w-auto"
        />

        {/* Top-aligned alumni journey photography strip */}
        <div className="mt-2 grid w-full grid-cols-1 gap-5 sm:grid-cols-3">
          {STORY_PHOTOS.map((photo) => (
            <div
              key={photo.key}
              className="sx-photo-bezel rounded-[1.75rem] p-2"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] bg-muted">
                <Image
                  src={photo.src}
                  alt={t(`photoAlts.${photo.key}`)}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  style={{ objectPosition: photo.objectPosition }}
                  className="object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
