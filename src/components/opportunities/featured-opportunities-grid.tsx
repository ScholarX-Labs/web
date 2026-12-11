"use client";

import { useRef } from "react";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { useFormatter, useTranslations } from "next-intl";
import { useOpportunitySheet } from "@/hooks/use-opportunity-sheet";
import { formatOpportunityTagLabel } from "@/lib/opportunities/labels";
import type { Opportunity } from "@/lib/opportunities/types";
import { cn } from "@/lib/utils";
import { OpportunityFundingBadge } from "./OpportunityBadge";
import OpportunityModal from "./OpportunityModal";

function FeaturedOpportunityCard({
  opportunity,
  isActiveSource,
  onOpen,
}: {
  opportunity: Opportunity;
  isActiveSource: boolean;
  onOpen: (
    opportunity: Opportunity,
    originRect: DOMRect,
    triggerElement: HTMLElement,
  ) => void;
}) {
  const tFeatured = useTranslations("opportunities.featured");
  const tFilters = useTranslations("opportunities.filters.values");
  const tCard = useTranslations("opportunities.card");
  const format = useFormatter();

  const cardRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const formattedDeadline =
    opportunity.deadline && !Number.isNaN(Date.parse(opportunity.deadline))
      ? format.dateTime(new Date(opportunity.deadline), {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : opportunity.deadline;

  const locationLabel =
    opportunity.location ||
    (opportunity.country && opportunity.country.length > 0
      ? opportunity.country.slice(0, 2).join(", ")
      : null);

  const fundingValue = opportunity.fundType?.[0];

  const handleOpen = () => {
    const cardElement = cardRef.current;
    const triggerElement = triggerRef.current;
    if (!cardElement || !triggerElement) return;
    onOpen(opportunity, cardElement.getBoundingClientRect(), triggerElement);
  };

  return (
    <article
      ref={cardRef}
      className={cn(
        "sx-card-lift group relative flex flex-col justify-between gap-4 rounded-2xl border border-border/60 bg-card p-5 text-start shadow-xs",
        "transition-[opacity,transform,border-color,box-shadow] duration-200",
        "hover:border-[var(--color-hero-blue)]/40 hover:shadow-md",
        isActiveSource && "opacity-30",
      )}
    >
      <div className="flex flex-col gap-2">
        {fundingValue ? (
          <OpportunityFundingBadge
            funding={fundingValue}
            label={formatOpportunityTagLabel(fundingValue, tFilters)}
          />
        ) : null}
        <h3 className="line-clamp-2 text-base font-bold text-foreground transition-colors duration-200 group-hover:text-[var(--color-hero-blue-dark)] dark:group-hover:text-sky-300">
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
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {opportunity.description}
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t border-border/50 pt-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {formattedDeadline ? (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" aria-hidden="true" />
              <span>
                {tFeatured("deadlineLabel")}: {formattedDeadline}
              </span>
            </span>
          ) : null}
          {locationLabel ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              <span>{locationLabel}</span>
            </span>
          ) : null}
        </div>

        <div className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--color-hero-blue-dark)] transition-colors group-hover:text-[var(--color-hero-heading)] dark:text-sky-300 dark:hover:text-sky-200">
          <span>{tFeatured("viewOpportunity")}</span>
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}

export function FeaturedOpportunitiesGrid({
  opportunities,
}: {
  opportunities: readonly Opportunity[];
}) {
  const { activeSheet, openSheet, closeSheet, handleApply } =
    useOpportunitySheet("featured_opportunities");

  return (
    <>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {opportunities.map((item, idx) => (
          <FeaturedOpportunityCard
            key={item.id ?? `${item.title}-${idx}`}
            opportunity={item}
            isActiveSource={Boolean(
              activeSheet &&
                item.id &&
                activeSheet.opportunity.id === item.id,
            )}
            onOpen={openSheet}
          />
        ))}
      </div>

      <AnimatePresence>
        {activeSheet ? (
          <OpportunityModal
            key={activeSheet.opportunity.id ?? activeSheet.opportunity.title}
            opportunity={activeSheet.opportunity}
            isOpen
            originRect={activeSheet.originRect}
            triggerElement={activeSheet.triggerElement}
            onApply={handleApply}
            onClose={closeSheet}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
