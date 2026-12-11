import { Calendar } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";
import { SITE_CONTENT } from "@/config/site-content";
import { getSiteUrl } from "@/lib/site-url";
import { SummitCta } from "./summit-cta";
import { serializeSummitEventJsonLd } from "./summit-policy";

export async function SummitHeroSection() {
  const [t, format] = await Promise.all([
    getTranslations("summit.hero"),
    getFormatter(),
  ]);

  const summit = SITE_CONTENT.summit;
  const formattedDate = format.dateTime(
    new Date(`${summit.isoDate}T00:00:00Z`),
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    },
  );

  const eventJsonLd = serializeSummitEventJsonLd(summit, getSiteUrl());

  return (
    <SectionShell
      id="summit-hero"
      ariaLabelledBy="summit-hero-heading"
      surface="dark"
      spacing="spacious"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: eventJsonLd }}
      />

      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="flex flex-col items-start gap-6 text-start lg:col-span-7">
          <SectionHeading
            id="summit-hero-heading"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("description")}
            as="h1"
            inverted
          />
          <SummitCta sourceSection="summit_hero" inverted />
        </div>

        <div className="lg:col-span-5">
          <div className="flex flex-col gap-5 rounded-3xl border border-white/15 bg-white/[0.06] p-7 text-start backdrop-blur-md">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-blue-200">
              <Calendar className="size-3.5" aria-hidden="true" />
              <span>{t("editionCardTitle", { edition: summit.edition })}</span>
            </div>

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
                  {t("dateLabel")}
                </dt>
                <dd className="text-lg font-bold text-white">
                  <time dateTime={summit.isoDate}>{formattedDate}</time>
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
                  {t("statusLabel")}
                </dt>
                <dd className="text-lg font-bold text-blue-200">
                  {t(`status.${summit.registrationStatus}`)}
                </dd>
              </div>
            </dl>

            <SummitCta
              sourceSection="summit_edition_card"
              inverted
              className="w-full"
            />
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
