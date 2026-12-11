"use client";

import { useState, useRef, type KeyboardEvent, type RefObject } from "react";
import { ArrowRight, Loader2, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { useCtaTracking } from "@/components/analytics/use-cta-tracking";
import {
  AI_SEARCH_MAX_QUERY_LENGTH,
  AI_SEARCH_SUGGESTION_KEYS,
  type AiSearchSuggestionKey,
} from "@/lib/ai-search/utils";
import { cn } from "@/lib/utils";

interface SearchHeroProps {
  initialQuery: string;
  onSearch: (query: string) => void;
  isLoading: boolean;
  statusLabel?: string;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
}

interface SearchPromptCardProps {
  initialQuery: string;
  onSearch: (query: string) => void;
  isLoading: boolean;
  statusLabel?: string;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
}

function SearchPromptCard({
  initialQuery,
  onSearch,
  isLoading,
  statusLabel,
  inputRef,
}: SearchPromptCardProps) {
  const t = useTranslations("aiSearch");
  const trackCta = useCtaTracking();
  const [query, setQuery] = useState(initialQuery);
  const localRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = inputRef ?? localRef;

  const trimmedLength = query.trim().length;
  const charCount = query.length;
  const isTooLong = charCount > AI_SEARCH_MAX_QUERY_LENGTH;
  const isNearLimit = charCount >= AI_SEARCH_MAX_QUERY_LENGTH - 30;

  function handleSubmit() {
    const trimmed = query.trim();
    if (!trimmed || isLoading || trimmed.length > AI_SEARCH_MAX_QUERY_LENGTH) {
      return;
    }
    onSearch(trimmed);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function handleClear() {
    setQuery("");
    textareaRef.current?.focus();
  }

  function handleChipClick(key: AiSearchSuggestionKey) {
    const promptText = t(`hero.suggestions.${key}`);
    setQuery(promptText);
    trackCta({
      ctaId: "ai_search_example_prompt_click",
      ctaLabel: key,
      ctaPlacement: "ai_search_hero",
    });
    onSearch(promptText);
  }

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_12px_40px_-16px_rgba(51,153,204,0.22)] transition-[border-color,box-shadow] duration-150 focus-within:border-scholar-blue/60 focus-within:ring-2 focus-within:ring-scholar-blue/15">
      <div className="relative p-4 pb-2">
        <Textarea
          ref={textareaRef}
          value={query}
          maxLength={AI_SEARCH_MAX_QUERY_LENGTH}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t("hero.placeholder")}
          aria-invalid={isTooLong || undefined}
          className={cn(
            "min-h-24 resize-none border-0 bg-transparent p-2 pe-11 text-base shadow-none placeholder:text-muted-foreground/75 focus-visible:ring-0",
          )}
          aria-label={t("hero.searchAriaLabel")}
        />

        {query.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={t("hero.clearLabel")}
            className="absolute end-3 top-3 inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}

        <div className="flex items-center justify-between px-2 pt-1 text-xs">
          <span
            className={cn(
              "text-destructive transition-opacity duration-150",
              isTooLong ? "opacity-100" : "opacity-0",
            )}
            aria-live="polite"
          >
            {isTooLong
              ? t("hero.tooLong", { max: AI_SEARCH_MAX_QUERY_LENGTH })
              : ""}
          </span>
          <span
            className={cn(
              "tabular-nums text-muted-foreground",
              isTooLong && "font-semibold text-destructive",
              !isTooLong && isNearLimit && "text-amber-600 dark:text-amber-400",
            )}
          >
            {t("hero.charCount", {
              count: charCount,
              max: AI_SEARCH_MAX_QUERY_LENGTH,
            })}
          </span>
        </div>
      </div>

      {/* Example prompt chips */}
      <div className="flex flex-col gap-2 px-4 pb-4">
        <span className="text-xs font-medium text-muted-foreground">
          {t("hero.tryLabel")}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {AI_SEARCH_SUGGESTION_KEYS.map((chipKey) => {
            const promptText = t(`hero.suggestions.${chipKey}`);
            return (
              <button
                key={chipKey}
                type="button"
                onClick={() => handleChipClick(chipKey)}
                className="min-h-10 cursor-pointer rounded-full border border-scholar-blue/20 bg-scholar-blue/10 px-3.5 py-2 text-start text-xs font-medium text-scholar-blue-dark transition-colors duration-150 hover:bg-scholar-blue/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue dark:border-sky-400/20 dark:bg-sky-500/12 dark:text-sky-300 dark:hover:bg-sky-500/20 sm:min-h-9"
                aria-label={t("hero.tryChipLabel", { text: promptText })}
              >
                {promptText}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-width submit button */}
      <div className="px-4 pb-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={trimmedLength === 0 || isLoading || isTooLong}
          className="group flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-scholar-blue to-scholar-blue-dark py-2.5 text-sm font-semibold text-white transition-[filter,transform,opacity] duration-150 hover:brightness-110 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={t("hero.submitAlt")}
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{t("hero.searching")}</span>
            </>
          ) : (
            <>
              <span>{t("hero.submitAlt")}</span>
              <ArrowRight
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </div>

      {/* Compositor-safe loading stage indicator using CSS grid-rows */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          isLoading && statusLabel
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="flex items-center gap-2 px-4 pb-3 text-xs font-semibold text-scholar-blue-dark dark:text-sky-300">
            <span role="status" aria-live="polite">
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Powered by footer */}
      <div className="flex items-center gap-1.5 border-t border-border/70 px-4 pb-3 pt-3 text-xs text-muted-foreground">
        <Sparkles
          className="size-3.5 text-scholar-blue"
          aria-hidden="true"
        />
        <span>{t("hero.poweredBy")}</span>
      </div>
    </div>
  );
}

export function SearchHero({
  initialQuery,
  onSearch,
  isLoading,
  statusLabel,
  inputRef,
}: SearchHeroProps) {
  const t = useTranslations("aiSearch");

  return (
    <section
      aria-labelledby="ai-search-hero-heading"
      className="flex flex-col items-center bg-muted/30 px-4 py-14 dark:bg-background md:py-20"
    >
      {/* Hero Heading */}
      <div className="animate-fade-in-up mb-10 max-w-3xl text-center">
        <span className="mb-4 inline-flex items-center rounded-full border border-scholar-blue/25 bg-scholar-blue/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-scholar-blue-dark dark:text-sky-300">
          {t("hero.badge")}
        </span>
        <h1
          id="ai-search-hero-heading"
          className="mb-4 text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl"
        >
          {t("hero.titlePrefix")}{" "}
          <span className="text-scholar-blue">{t("hero.titleBrand")}</span>
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t("hero.description")}
        </p>
      </div>

      {/* Keyed by initialQuery so URL/chip updates reset the draft cleanly without effects */}
      <SearchPromptCard
        key={initialQuery}
        initialQuery={initialQuery}
        onSearch={onSearch}
        isLoading={isLoading}
        statusLabel={statusLabel}
        inputRef={inputRef}
      />
    </section>
  );
}
