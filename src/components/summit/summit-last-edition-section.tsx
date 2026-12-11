import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  SectionHeading,
  SectionShell,
  StatBlock,
} from "@/components/marketing";
import { SITE_CONTENT } from "@/config/site-content";
import { SUMMIT_HIGHLIGHT_PHOTOS } from "@/config/summit-speakers";

export async function SummitLastEditionSection() {
  const t = await getTranslations("summit.lastSummit");
  const lastEdition = SITE_CONTENT.summit.lastEdition;

  return (
    <SectionShell id="last-summit" ariaLabelledBy="summit-last-heading">
      <div className="flex flex-col gap-10">
        <SectionHeading
          id="summit-last-heading"
          eyebrow={t("eyebrow", { year: lastEdition.year })}
          title={t("title")}
          description={t("description")}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <StatBlock
            value={lastEdition.students}
            suffix="+"
            label={t("metrics.students", { year: lastEdition.year })}
          />
          <StatBlock
            value={lastEdition.speakers}
            suffix="+"
            label={t("metrics.speakers")}
          />
        </div>

        {SUMMIT_HIGHLIGHT_PHOTOS.length > 0 ? (
          <div>
            <a
              href="#summit-highlights"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-hero-blue)] transition-colors hover:text-[var(--color-hero-heading)]"
            >
              <span>{t("viewHighlights")}</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        ) : null}
      </div>
    </SectionShell>
  );
}
