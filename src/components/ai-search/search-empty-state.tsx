"use client";

import { SearchX } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { AI_SEARCH_SUGGESTION_KEYS } from "@/lib/ai-search/utils";
import { emptyStateVariants } from "@/lib/ai-search-animations";

interface SearchEmptyStateProps {
  onSelectSuggestion: (query: string) => void;
  onEditSearch: () => void;
}

export function SearchEmptyState({
  onSelectSuggestion,
  onEditSearch,
}: SearchEmptyStateProps) {
  const t = useTranslations("aiSearch");

  return (
    <motion.section
      variants={emptyStateVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6"
    >
      <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-scholar-blue/10 text-scholar-blue">
        <SearchX className="size-7" aria-hidden="true" />
      </div>

      <h2 className="mb-2 text-2xl font-bold text-foreground">
        {t("results.noResultsTitle")}
      </h2>
      <p className="mb-6 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        {t("results.noResultsDescription")}
      </p>

      <button
        type="button"
        onClick={onEditSearch}
        className="mb-8 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-scholar-blue px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-scholar-blue-dark active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue focus-visible:ring-offset-2"
      >
        {t("results.tryNewSearch")}
      </button>

      <div className="w-full space-y-3 border-t border-border/60 pt-6">
        <p className="text-xs font-medium text-muted-foreground">
          {t("results.trySuggestions")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {AI_SEARCH_SUGGESTION_KEYS.map((key) => {
            const promptText = t(`hero.suggestions.${key}`);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectSuggestion(promptText)}
                className="min-h-10 cursor-pointer rounded-full border border-scholar-blue/20 bg-scholar-blue/10 px-3.5 py-2 text-start text-xs font-medium text-scholar-blue-dark transition-colors duration-150 hover:bg-scholar-blue/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue dark:border-sky-400/20 dark:bg-sky-500/12 dark:text-sky-300"
              >
                {promptText}
              </button>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
