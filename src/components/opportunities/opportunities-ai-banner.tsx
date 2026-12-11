import { Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CtaGroup } from "@/components/marketing";
import { ROUTES } from "@/lib/routes";

export async function OpportunitiesAiBanner() {
  const t = await getTranslations("opportunities.aiBanner");

  return (
    <section
      aria-labelledby="opportunities-ai-banner-heading"
      className="py-8"
    >
      <div className="container mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--color-hero-blue)]/20 bg-gradient-to-br from-[var(--color-hero-blue)]/[0.08] via-card to-card p-6 text-start shadow-xs sm:p-8 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-hero-blue)]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {t("eyebrow")}
            </span>
            <h2
              id="opportunities-ai-banner-heading"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              {t("title")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t("description")}
            </p>
          </div>

          <CtaGroup
            primary={{
              label: t("cta"),
              href: ROUTES.AI_SEARCH,
              ctaId: "opportunities_ai_banner",
              ctaPlacement: "opportunities_ai_callout",
            }}
            className="shrink-0"
          />
        </div>
      </div>
    </section>
  );
}
