import { Bot, Search, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CtaLink, SectionHeading, SectionShell } from "@/components/marketing";
import type { DiscoverChipLink } from "@/lib/home/home-view-model";
import type { Locale } from "@/lib/i18n/locales";
import { Link } from "@/lib/i18n/navigation";
import { ROUTES } from "@/lib/routes";

export async function DiscoverSection({
  locale,
  chips,
}: {
  locale: Locale;
  chips: readonly DiscoverChipLink[];
}) {
  const t = await getTranslations({ locale, namespace: "home.discover" });

  return (
    <SectionShell
      id="discover"
      ariaLabelledBy="discover-heading"
      containerWidth="wide"
      className="border-b border-border/50 bg-[linear-gradient(180deg,#EBF5FC_0%,#F7FBFE_65%,#FFFFFF_100%)] dark:bg-none dark:bg-muted/20"
    >
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-3 text-start">
          <SectionHeading
            id="discover-heading"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("subtitle")}
          />
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            {t("description")}
          </p>
        </div>

        {/* Asymmetric 7 + 5 Bento Showcase */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="sx-glass-surface relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl p-7 text-start sm:p-9 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-20 -top-20 size-64 rounded-full bg-[radial-gradient(circle,rgba(51,153,204,0.12),transparent_70%)] blur-2xl"
            />
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[var(--color-hero-blue)]/12 text-[var(--color-hero-blue-text)] ring-1 ring-[var(--color-hero-blue)]/25 dark:bg-sky-400/12 dark:text-sky-300 dark:ring-sky-400/25">
                  <Search className="size-5" aria-hidden="true" />
                </span>
                <span className="sx-glass-pill rounded-full px-3 py-1 font-mono text-xs font-medium text-muted-foreground">
                  /opportunities
                </span>
              </div>

              <h3 className="text-2xl font-bold tracking-tight text-foreground">
                {t("cards.database.title")}
              </h3>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                {t("cards.database.body")}
              </p>

              {/* Real interactive filter shortcut links */}
              <div className="flex flex-wrap gap-2 pt-2">
                {chips.map((chip) => (
                  <Link
                    key={chip.key}
                    href={chip.href}
                    className="sx-glass-pill sx-btn inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[var(--color-hero-heading)] hover:border-[var(--color-hero-blue)]/45 hover:text-[var(--color-hero-blue-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] dark:text-slate-200 dark:hover:text-sky-300"
                  >
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-[var(--color-hero-blue)]/70"
                    />
                    {t(`filterChipLabels.${chip.key}`)}
                  </Link>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-2">
              <CtaLink
                intent="brand"
                surface="light"
                action={{
                  label: t("cards.database.cta"),
                  href: ROUTES.OPPORTUNITIES,
                  ctaId: "home_discover_opportunities",
                  ctaPlacement: "home_discover",
                }}
              />
            </div>
          </div>

          <div className="sx-glass-dark relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl p-7 text-start text-white sm:p-9 lg:col-span-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-16 -top-16 size-56 rounded-full bg-[radial-gradient(circle,rgba(51,153,204,0.34),transparent_70%)] blur-xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -start-12 size-48 rounded-full bg-[radial-gradient(circle,rgba(255,106,58,0.22),transparent_70%)] blur-xl"
            />

            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-white/10 text-sky-300 ring-1 ring-white/15">
                  <Bot className="size-5" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200 backdrop-blur-md">
                  <Sparkles
                    className="size-3 text-[var(--color-hero-orange)]"
                    aria-hidden="true"
                  />
                  AI
                </span>
              </div>

              <h3 className="text-2xl font-bold tracking-tight text-white">
                {t("cards.aiSearch.title")}
              </h3>
              <p className="text-base leading-relaxed text-white/75">
                {t("cards.aiSearch.body")}
              </p>

              <div className="mt-1 rounded-2xl border border-white/14 bg-white/[0.07] px-3.5 py-2.5 text-xs text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md">
                &ldquo;{t("cards.aiSearch.promptSample")}&rdquo;
              </div>
            </div>

            <div className="relative z-10 pt-2">
              <CtaLink
                intent="primary"
                surface="dark"
                action={{
                  label: t("cards.aiSearch.cta"),
                  href: ROUTES.AI_SEARCH,
                  ctaId: "home_discover_ai_search",
                  ctaPlacement: "home_discover",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
