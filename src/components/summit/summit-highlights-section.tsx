import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";
import { SUMMIT_HIGHLIGHT_PHOTOS } from "@/config/summit-speakers";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";

export async function SummitHighlightsSection() {
  if (SUMMIT_HIGHLIGHT_PHOTOS.length === 0) {
    return null;
  }

  const [t, rawLocale] = await Promise.all([
    getTranslations("summit.highlights"),
    getLocale().catch(() => DEFAULT_LOCALE),
  ]);
  const locale: Locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  return (
    <SectionShell
      id="summit-highlights"
      ariaLabelledBy="summit-highlights-heading"
      surface="muted"
    >
      <div className="flex flex-col gap-10">
        <SectionHeading
          id="summit-highlights-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {SUMMIT_HIGHLIGHT_PHOTOS.map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm"
            >
              <Image
                src={photo.src}
                alt={photo.alt[locale]}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                sizes="(max-width: 640px) 100vw, 33vw"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
