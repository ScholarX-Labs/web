"use client";

import { RefreshCcw, Search, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { ROUTES } from "@/lib/routes";

export function OpportunitiesEmptyState({
  searchQuery,
  hasActiveFilters,
  onReset,
}: {
  searchQuery: string;
  hasActiveFilters: boolean;
  onReset: () => void;
}) {
  const t = useTranslations("opportunities.results");
  const trimmedQuery = searchQuery.trim();
  const aiSearchHref = trimmedQuery
    ? `${ROUTES.AI_SEARCH}?q=${encodeURIComponent(trimmedQuery)}`
    : ROUTES.AI_SEARCH;

  return (
    <div className="flex flex-col items-center justify-center gap-5 rounded-3xl border border-dashed border-border/80 bg-card/60 px-6 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Search size={28} aria-hidden="true" />
      </div>

      <div className="max-w-md space-y-1.5">
        <h3 className="text-xl font-bold text-foreground sm:text-2xl">
          {t("emptyTitle")}
        </h3>
        <p className="text-sm text-muted-foreground sm:text-base">
          {t("emptyDescription")}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {hasActiveFilters || trimmedQuery ? (
          <button
            type="button"
            onClick={onReset}
            className="sx-btn inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:border-[var(--color-hero-blue)]/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]"
          >
            <RefreshCcw size={16} aria-hidden="true" />
            <span>{t("resetFilters")}</span>
          </button>
        ) : null}

        <Link
          href={aiSearchHref}
          className="sx-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-hero-blue)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--color-hero-blue-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] focus-visible:ring-offset-2"
        >
          <Sparkles size={16} aria-hidden="true" />
          <span>
            {trimmedQuery
              ? t("tryAiSearchFor", { query: trimmedQuery })
              : t("tryAiSearch")}
          </span>
        </Link>
      </div>
    </div>
  );
}
