"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { MAX_OPPORTUNITIES_QUERY_LENGTH } from "@/lib/opportunities/schema";
import { OPPORTUNITY_SEARCH_PARSERS } from "@/lib/opportunities/search-parsers";
import { cn } from "@/lib/utils";

export default function OpportunitiesSearchInput() {
  const t = useTranslations("opportunities.search");
  const [{ q }, setSearchState] = useQueryStates(OPPORTUNITY_SEARCH_PARSERS, {
    shallow: true,
  });

  const [draftQuery, setDraftQuery] = useState(q);
  const [prevUrlQuery, setPrevUrlQuery] = useState(q);

  if (q !== prevUrlQuery) {
    setPrevUrlQuery(q);
    setDraftQuery(q);
  }

  const handleSearch = () => {
    const trimmed = draftQuery.trim().slice(0, MAX_OPPORTUNITIES_QUERY_LENGTH);
    void setSearchState({
      q: trimmed.length > 0 ? trimmed : null,
      page: 1,
    });
  };

  const handleClear = () => {
    setDraftQuery("");
    if (q) {
      void setSearchState({
        q: null,
        page: 1,
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="relative my-5 flex w-full max-w-2xl"
    >
      <div
        className={cn(
          "flex w-full items-center rounded-full border-2 border-border/80 bg-card px-3 py-1.5 shadow-lg transition-[border-color,box-shadow] duration-200 sm:px-5 sm:py-2",
          "focus-within:border-[var(--color-hero-blue)] focus-within:ring-4 focus-within:ring-[var(--color-hero-blue)]/20",
        )}
      >
        <Search
          className="hidden shrink-0 text-muted-foreground sm:block"
          size={20}
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label={t("ariaLabel")}
          className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none sm:px-3 sm:text-base [&::-webkit-search-cancel-button]:hidden"
          maxLength={MAX_OPPORTUNITIES_QUERY_LENGTH}
          placeholder={t("placeholder")}
          value={draftQuery}
          onChange={(e) => setDraftQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <AnimatePresence>
          {draftQuery ? (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.14 }}
              onClick={handleClear}
              aria-label={t("clear")}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]"
            >
              <X size={18} aria-hidden="true" />
            </motion.button>
          ) : null}
        </AnimatePresence>
        <div
          className="mx-2 hidden h-7 w-px bg-border sm:block"
          aria-hidden="true"
        />
        <button
          type="button"
          aria-label={t("submit")}
          onClick={handleSearch}
          className="sx-btn inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-hero-blue)] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[var(--color-hero-blue-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] focus-visible:ring-offset-2 sm:px-5 sm:text-sm"
        >
          <span className="hidden sm:inline">{t("submit")}</span>
          <Search className="size-4 sm:hidden" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}
