import { getTranslations } from "next-intl/server";
import type { DiscoverChipLink } from "@/lib/home/home-view-model";
import type { Locale } from "@/lib/i18n/locales";
import { V3DiscoverPreviews } from "./v3-discover-previews";

export async function V3DiscoverSection({
  locale,
  chips,
}: {
  locale: Locale;
  chips: readonly DiscoverChipLink[];
}) {
  const t = await getTranslations({ locale, namespace: "home.discover" });

  return (
    <section
      id="discover"
      aria-labelledby="v3-discover-heading"
      className="bg-[#EDF7FD] py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-3 text-start">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2596CE]">
            {t("eyebrow")}
          </span>
          <h2
            id="v3-discover-heading"
            className="font-display text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0B1F33] sm:text-4xl"
          >
            {t("title")}
          </h2>
          <p className="text-base leading-relaxed text-[#4A5D73] sm:text-[17px]">
            {t("description")}
          </p>
        </div>

        <V3DiscoverPreviews chips={chips} />
      </div>
    </section>
  );
}
