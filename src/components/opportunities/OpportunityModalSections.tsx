"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Globe,
  MapPin,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { formatOpportunityTagLabel } from "@/lib/opportunities/labels";
import type { Opportunity } from "@/lib/opportunities/types";
import { cn } from "@/lib/utils";
import {
  OpportunityFundingBadge,
  OpportunitySubtypeBadge,
} from "./OpportunityBadge";

export type RevealPropsFactory = (index: number) => {
  initial: false;
  animate: { opacity: number; y: number };
  transition: {
    duration: number;
    delay: number;
    ease: readonly [number, number, number, number];
  };
};

export function CopyLinkBox({ url }: { url: string }) {
  const t = useTranslations("opportunities.modal");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy application link:", err);
    }
  };

  return (
    <div className="relative">
      <p className="mb-1.5 ms-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t("applicationLink")}
      </p>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-1.5 sm:rounded-2xl sm:px-4 sm:py-2">
        <p className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground sm:text-sm">
          {url}
        </p>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? t("copied") : t("copyLink")}
          className={cn(
            "sx-btn inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-white transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]",
            copied
              ? "bg-emerald-600 shadow-sm"
              : "bg-[var(--color-hero-blue)] hover:bg-[var(--color-hero-blue-dark)]",
          )}
        >
          {copied ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Copy size={16} aria-hidden="true" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {copied ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2"
          >
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-lg">
              <Check size={12} aria-hidden="true" />
              <span>{t("copied")}</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function OpportunityModalQuickInfo({
  opportunity,
  reveal,
}: {
  opportunity: Opportunity;
  reveal: RevealPropsFactory;
}) {
  const t = useTranslations("opportunities.modal");
  const format = useFormatter();

  const locationLabel =
    opportunity.location ||
    (opportunity.country && opportunity.country.length > 0
      ? opportunity.country.slice(0, 3).join(", ")
      : null);

  const formattedDeadline =
    opportunity.deadline && !Number.isNaN(Date.parse(opportunity.deadline))
      ? format.dateTime(new Date(opportunity.deadline), {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : opportunity.deadline;

  if (!locationLabel && !formattedDeadline && !opportunity.officialWebsite) {
    return null;
  }

  return (
    <motion.div
      {...reveal(1)}
      className="flex flex-wrap gap-3 rounded-2xl border border-border/60 bg-muted/35 p-4 text-xs sm:gap-4 sm:p-5 sm:text-sm"
    >
      {locationLabel ? (
        <div className="flex items-center gap-2.5 font-semibold text-foreground">
          <div className="rounded-lg bg-[var(--color-hero-blue)]/10 p-1.5 text-[var(--color-hero-blue)]">
            <MapPin size={16} aria-hidden="true" />
          </div>
          <span>{locationLabel}</span>
        </div>
      ) : null}

      {formattedDeadline ? (
        <div className="flex items-center gap-2.5 font-semibold text-foreground">
          <div className="rounded-lg bg-[var(--color-hero-blue)]/10 p-1.5 text-[var(--color-hero-blue)]">
            <Calendar size={16} aria-hidden="true" />
          </div>
          <span>{t("deadline", { date: formattedDeadline })}</span>
        </div>
      ) : null}

      {opportunity.officialWebsite ? (
        <div className="flex items-center gap-2.5 font-semibold">
          <div className="rounded-lg bg-[var(--color-hero-blue)]/10 p-1.5 text-[var(--color-hero-blue)]">
            <Globe size={16} aria-hidden="true" />
          </div>
          <a
            href={opportunity.officialWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--color-hero-blue-dark)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] dark:text-sky-300"
          >
            {t("officialWebsite")}
          </a>
        </div>
      ) : null}
    </motion.div>
  );
}

export function OpportunityModalMetadata({
  opportunity,
  reveal,
}: {
  opportunity: Opportunity;
  reveal: RevealPropsFactory;
}) {
  const t = useTranslations("opportunities.modal");
  const tFilters = useTranslations("opportunities.filters.values");

  const hasFundType = Boolean(opportunity.fundType?.length);
  const hasSubtype = Boolean(opportunity.subtype?.length);

  if (!hasFundType && !hasSubtype) {
    return null;
  }

  return (
    <motion.div
      {...reveal(2)}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8"
    >
      {hasFundType ? (
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            {t("fundingDetails")}
          </h3>
          <div className="flex flex-wrap gap-2">
            {opportunity.fundType?.map((type) => (
              <OpportunityFundingBadge
                key={type}
                funding={type}
                label={formatOpportunityTagLabel(type, tFilters)}
                showIcon
              />
            ))}
          </div>
        </div>
      ) : null}

      {hasSubtype ? (
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            {t("opportunityType")}
          </h3>
          <div className="flex flex-wrap gap-2">
            {opportunity.subtype?.map((subtype) => (
              <OpportunitySubtypeBadge
                key={subtype}
                subtype={subtype}
                label={formatOpportunityTagLabel(subtype, tFilters)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}

export function OpportunityModalBody({
  opportunity,
  reveal,
}: {
  opportunity: Opportunity;
  reveal: RevealPropsFactory;
}) {
  const t = useTranslations("opportunities.modal");
  const hasRequirements = Boolean(
    opportunity.gpa ||
      (opportunity.documentsRequired &&
        opportunity.documentsRequired.length > 0),
  );

  return (
    <>
      <motion.div {...reveal(3)} className="space-y-5">
        <div>
          <h3 className="mb-2 text-base font-bold text-foreground sm:text-lg">
            {t("description")}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {opportunity.description}
          </p>
        </div>

        {opportunity.eligibility ? (
          <div>
            <h3 className="mb-2 text-base font-bold text-foreground sm:text-lg">
              {t("eligibility")}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {opportunity.eligibility}
            </p>
          </div>
        ) : null}

        {opportunity.benefits && opportunity.benefits.length > 0 ? (
          <div>
            <h3 className="mb-2 text-base font-bold text-foreground sm:text-lg">
              {t("benefits")}
            </h3>
            <ul className="space-y-2">
              {opportunity.benefits.map((benefit, i) => (
                <li
                  key={i}
                  className="flex gap-3 text-sm leading-relaxed text-muted-foreground sm:text-base"
                >
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-hero-blue)]"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </motion.div>

      {hasRequirements ? (
        <motion.div
          {...reveal(4)}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6"
        >
          {opportunity.gpa ? (
            <div className="rounded-2xl border border-border/60 bg-muted/35 p-4 sm:p-5">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {t("minGpa")}
              </span>
              <span className="text-lg font-extrabold text-foreground sm:text-xl">
                {opportunity.gpa}
              </span>
            </div>
          ) : null}

          {opportunity.documentsRequired &&
          opportunity.documentsRequired.length > 0 ? (
            <div className="rounded-2xl border border-border/60 bg-muted/35 p-4 sm:p-5">
              <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {t("requiredDocuments")}
              </span>
              <div className="flex flex-wrap gap-2">
                {opportunity.documentsRequired.map((doc, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground"
                  >
                    {doc}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </motion.div>
      ) : null}
    </>
  );
}

export function OpportunityModalFooter({
  opportunity,
  onApply,
  reveal,
}: {
  opportunity: Opportunity;
  onApply?: () => void;
  reveal: RevealPropsFactory;
}) {
  const t = useTranslations("opportunities.modal");

  return (
    <motion.div
      {...reveal(5)}
      className="shrink-0 border-t border-border/60 bg-muted/30 p-5 sm:p-7"
    >
      <div className="flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-end sm:gap-4">
        {opportunity.applicationLink ? (
          <div className="min-w-0 flex-1">
            <CopyLinkBox url={opportunity.applicationLink} />
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
          {opportunity.id ? (
            <Link
              href={`/opportunity/${opportunity.id}`}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-[var(--color-hero-blue)]/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] sm:rounded-2xl"
            >
              <span>{t("openFullPage")}</span>
              <ExternalLink size={15} aria-hidden="true" />
            </Link>
          ) : null}

          {opportunity.applicationLink ? (
            <a
              href={opportunity.applicationLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onApply}
              className="sx-btn inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-hero-blue)] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[var(--color-hero-blue-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] focus-visible:ring-offset-2 sm:flex-initial sm:rounded-2xl sm:px-7 sm:text-base"
            >
              <span>{t("applyNow")}</span>
              <ArrowUpRight
                size={18}
                strokeWidth={2.5}
                aria-hidden="true"
                className="rtl:-scale-x-100"
              />
            </a>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
