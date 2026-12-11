"use client";

import { ArrowUpDown, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SORT_OPTIONS,
  SORT_STRATEGIES,
  type SortOption,
} from "@/lib/ai-search/sort";

interface ResultsToolbarProps {
  query: string;
  visibleCount: number;
  totalCount: number;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onEditSearch: () => void;
}

export function ResultsToolbar({
  query,
  visibleCount,
  totalCount,
  sortBy,
  onSortChange,
  onEditSearch,
}: ResultsToolbarProps) {
  const t = useTranslations("aiSearch");

  return (
    <div className="sticky top-[72px] z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-bold text-foreground sm:text-lg">
            {query}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t("results.showingCount", {
              visible: visibleCount,
              total: totalCount,
            })}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Select
            value={sortBy}
            onValueChange={(value) => onSortChange(value as SortOption)}
          >
            <SelectTrigger
              aria-label={t("results.sortBy")}
              className="min-h-10 gap-2 rounded-xl border-border/80 bg-card px-3 text-sm font-medium"
            >
              <ArrowUpDown
                className="size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" position="popper">
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {t(SORT_STRATEGIES[option].labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <button
            type="button"
            onClick={onEditSearch}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-scholar-blue/30 bg-scholar-blue/10 px-3.5 py-2 text-xs font-semibold text-scholar-blue-dark transition-colors duration-150 hover:bg-scholar-blue/18 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue dark:text-sky-300 sm:text-sm"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            <span>{t("results.editSearch")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
