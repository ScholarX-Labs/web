"use client";

import { memo, useRef } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Calendar, DollarSign, ArrowRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SearchResult } from "@/lib/ai-search/types";
import { getOpportunityCategory } from "@/lib/ai-search/utils";
import { cardVariants } from "@/lib/ai-search-animations";
import { cn } from "@/lib/utils";

interface ScholarshipCardProps {
  result: SearchResult;
  onViewDetails: (
    result: SearchResult,
    originRect: DOMRect,
    triggerElement: HTMLElement,
  ) => void;
  isSelected?: boolean;
}

export const ScholarshipCard = memo(function ScholarshipCard({
  result,
  onViewDetails,
  isSelected = false,
}: ScholarshipCardProps) {
  const t = useTranslations("aiSearch.card");
  const cardRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const category = getOpportunityCategory(result);
  const secondaryTag =
    result.tags && result.tags.length > 1 ? result.tags[1] : null;

  function handleOpen() {
    const cardElement = cardRef.current;
    const triggerElement = triggerRef.current;
    if (!cardElement || !triggerElement) return;
    onViewDetails(result, cardElement.getBoundingClientRect(), triggerElement);
  }

  return (
    <motion.article
      ref={cardRef}
      layout="position"
      variants={cardVariants}
      className={cn(
        "group relative flex h-full min-h-[268px] flex-col overflow-hidden rounded-2xl border bg-card shadow-xs",
        "transition-[opacity,transform,box-shadow,border-color] duration-200 ease-out",
        "hover:-translate-y-0.5 hover:border-scholar-blue/45 hover:shadow-md",
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-scholar-blue has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
        isSelected
          ? "border-scholar-blue opacity-30 ring-2 ring-scholar-blue/25"
          : "border-border/80",
      )}
    >
      {/* Top: category badge + match % */}
      <div className="flex items-start justify-between gap-2 px-5 pb-3 pt-5">
        <div className="flex flex-wrap gap-1.5">
          {category && (
            <Badge
              variant="outline"
              className="h-auto rounded-full border-scholar-blue/30 bg-scholar-blue/10 px-3 py-1 text-[11px] font-semibold text-scholar-blue-dark dark:text-sky-300"
            >
              {category}
            </Badge>
          )}
          {secondaryTag && (
            <Badge
              variant="secondary"
              className="h-auto rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            >
              {secondaryTag}
            </Badge>
          )}
        </div>

        {result.match_percentage != null && (
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
            <Star
              className="size-3.5 fill-current"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold tabular-nums">
              {Math.round(result.match_percentage)}%
            </span>
          </div>
        )}
      </div>

      {/* Content — single stretched button covers the entire card surface */}
      <div className="flex flex-1 flex-col gap-3 px-5">
        <div>
          <h3 className="mb-1.5 text-base font-bold leading-snug text-foreground">
            <button
              ref={triggerRef}
              type="button"
              onClick={handleOpen}
              className="cursor-pointer text-start transition-colors duration-150 after:absolute after:inset-0 after:z-10 after:rounded-2xl group-hover:text-scholar-blue focus-visible:outline-none"
            >
              {result.title}
            </button>
          </h3>
          {result.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {result.description}
            </p>
          )}
        </div>

        {/* Static funding and deadline metadata */}
        <div className="flex flex-col gap-2 text-sm">
          {(result.fundingLevel || result.funding) && (
            <div className="flex items-center gap-2 text-foreground/85">
              <div className="rounded-lg bg-scholar-blue/10 p-1.5">
                <DollarSign
                  className="size-4 text-scholar-blue"
                  aria-hidden="true"
                />
              </div>
              <span className="font-semibold">
                {result.fundingLevel || result.funding}
              </span>
            </div>
          )}
          {result.deadline && (
            <div className="flex items-center gap-2 text-foreground/85">
              <div className="rounded-lg bg-scholar-blue/10 p-1.5">
                <Calendar
                  className="size-4 text-scholar-blue"
                  aria-hidden="true"
                />
              </div>
              <span className="text-xs">
                {t("deadline", { date: result.deadline })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom visual CTA indicator (stretched button above handles all clicks/focus) */}
      <div className="pointer-events-none px-5 pb-5 pt-4">
        <span
          aria-hidden="true"
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-scholar-blue/25 bg-scholar-blue/8 py-2 text-sm font-semibold text-scholar-blue-dark transition-colors duration-150 group-hover:bg-scholar-blue/15 dark:text-sky-300"
        >
          <span>{t("viewDetails")}</span>
          <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </span>
      </div>
    </motion.article>
  );
});
