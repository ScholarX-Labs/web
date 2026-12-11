"use client";

import { useRef } from "react";
import { ArrowUpRight, Bookmark, Calendar, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { useFormatter, useTranslations } from "next-intl";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { opportunityCardItem } from "@/lib/motion-variants";
import { formatOpportunityTagLabel } from "@/lib/opportunities/labels";
import type { Opportunity } from "@/lib/opportunities/types";
import { cn } from "@/lib/utils";
import {
  OpportunityFundingBadge,
  OpportunitySubtypeBadge,
} from "./OpportunityBadge";

interface OpportunityCardProps {
  opportunity: Opportunity;
  isActiveSource?: boolean;
  onOpen: (
    opportunity: Opportunity,
    originRect: DOMRect,
    triggerElement: HTMLElement,
  ) => void;
}

export function OpportunityCard({
  opportunity,
  isActiveSource = false,
  onOpen,
}: OpportunityCardProps) {
  const tCard = useTranslations("opportunities.card");
  const tFilters = useTranslations("opportunities.filters.values");
  const format = useFormatter();

  const cardRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const formattedDeadline =
    opportunity.deadline && !Number.isNaN(Date.parse(opportunity.deadline))
      ? format.dateTime(new Date(opportunity.deadline), {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : opportunity.deadline;

  const locationLabel =
    opportunity.location ||
    (opportunity.country && opportunity.country.length > 0
      ? opportunity.country.slice(0, 2).join(", ")
      : null);

  const handleOpen = () => {
    const cardElement = cardRef.current;
    const triggerElement = triggerRef.current;
    if (!cardElement || !triggerElement) return;
    onOpen(opportunity, cardElement.getBoundingClientRect(), triggerElement);
  };

  return (
    <motion.article
      ref={cardRef}
      variants={opportunityCardItem}
      data-opportunity-id={opportunity.id}
      className={cn(
        "sx-card-lift group relative flex h-full flex-col gap-4 rounded-2xl border border-border/60 bg-card p-6 text-start shadow-xs",
        "transition-[opacity,transform,border-color,box-shadow] duration-200",
        "hover:border-[var(--color-hero-blue)]/40 hover:shadow-md",
        isActiveSource && "opacity-30",
      )}
    >
      {/* Top Row: Badges + Coming Soon Bookmark */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {opportunity.subtype?.slice(0, 2).map((subtype) => (
            <OpportunitySubtypeBadge
              key={subtype}
              subtype={subtype}
              label={formatOpportunityTagLabel(subtype, tFilters)}
            />
          ))}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <span
              role="button"
              tabIndex={0}
              aria-disabled="true"
              aria-label={tCard("bookmarkComingSoon")}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
              className="relative z-10 inline-flex size-10 shrink-0 cursor-not-allowed items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-muted-foreground opacity-55 shadow-inner transition-opacity hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]"
            >
              <Bookmark size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={8}
            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white shadow-md dark:bg-zinc-100 dark:text-zinc-900"
          >
            {tCard("upcomingFeature")}
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Main Content & Accessible Stretched Card Trigger */}
      <div className="flex-1 space-y-2.5">
        <h3 className="line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug tracking-tight text-foreground transition-colors duration-200 group-hover:text-[var(--color-hero-blue-dark)] dark:group-hover:text-sky-300">
          <button
            ref={triggerRef}
            type="button"
            onClick={handleOpen}
            aria-label={tCard("openDetailsAria", { title: opportunity.title })}
            className="text-start focus-visible:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-[var(--color-hero-blue)] focus-visible:after:ring-offset-2"
          >
            {opportunity.title}
          </button>
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {opportunity.description}
        </p>
      </div>

      {/* Footer Meta & Action Cue */}
      <div className="space-y-3.5 border-t border-border/50 pt-4">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
          {locationLabel ? (
            <div className="flex items-center gap-1.5">
              <MapPin
                size={14}
                className="shrink-0 text-[var(--color-hero-blue)]"
                aria-hidden="true"
              />
              <span>{locationLabel}</span>
            </div>
          ) : null}
          {formattedDeadline ? (
            <div className="flex items-center gap-1.5">
              <Calendar
                size={14}
                className="shrink-0 text-[var(--color-hero-blue)]"
                aria-hidden="true"
              />
              <span>{formattedDeadline}</span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap gap-1.5">
            {opportunity.fundType?.map((fundingType) => (
              <OpportunityFundingBadge
                key={fundingType}
                funding={fundingType}
                label={formatOpportunityTagLabel(fundingType, tFilters)}
              />
            ))}
          </div>

          <div className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--color-hero-blue-dark)] dark:text-sky-300">
            <span>{tCard("viewDetails")}</span>
            <ArrowUpRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default OpportunityCard;
