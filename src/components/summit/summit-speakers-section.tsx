import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";
import { SUMMIT_SPEAKERS } from "@/config/summit-speakers";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";

export async function SummitSpeakersSection() {
  if (SUMMIT_SPEAKERS.length === 0) {
    return null;
  }

  const [t, rawLocale] = await Promise.all([
    getTranslations("summit.speakers"),
    getLocale().catch(() => DEFAULT_LOCALE),
  ]);
  const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  return (
    <SectionShell
      id="summit-speakers"
      ariaLabelledBy="summit-speakers-heading"
      surface="muted"
    >
      <div className="flex flex-col gap-10">
        <SectionHeading
          id="summit-speakers-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SUMMIT_SPEAKERS.map((speaker) => (
            <article
              key={speaker.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card text-start shadow-xs"
            >
              <div className="relative aspect-square w-full bg-muted">
                <Image
                  src={speaker.photoUrl}
                  alt={speaker.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col gap-1 p-4">
                <h3 className="text-base font-bold text-foreground">
                  {speaker.name}
                </h3>
                <p className="text-xs font-medium text-muted-foreground">
                  {speaker.role[locale]}
                </p>
                <p className="text-xs text-muted-foreground/80">
                  {speaker.organization}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
