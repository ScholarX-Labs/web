"use client";

import { ArrowUpRight, Calendar, DollarSign, Globe, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import type { SearchResult } from "@/lib/ai-search/types";
import { getSafeExternalUrl, getSafeHostname } from "@/lib/ai-search/utils";

interface OpportunitySpecsListProps {
  result: SearchResult;
}

export function OpportunitySpecsList({ result }: OpportunitySpecsListProps) {
  const t = useTranslations("aiSearch.modal");
  const safeUrl = getSafeExternalUrl(result.url);
  const hostname = getSafeHostname(result.url);

  const hasAnySpec = Boolean(
    result.funding || result.deadline || result.location || (safeUrl && hostname),
  );

  if (!hasAnySpec) return null;

  return (
    <dl className="divide-y divide-border/70 border-y border-border/70">
      {result.funding && (
        <div className="flex items-start gap-3 py-3.5">
          <DollarSign
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <dt className="text-[13px] font-medium text-muted-foreground">
              {t("fundingAmount")}
            </dt>
            <dd className="mt-0.5 text-[15px] font-semibold leading-snug text-foreground">
              {result.funding}
            </dd>
          </div>
        </div>
      )}

      {result.deadline && (
        <div className="flex items-start gap-3 py-3.5">
          <Calendar
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <dt className="text-[13px] font-medium text-muted-foreground">
              {t("deadline")}
            </dt>
            <dd className="mt-0.5 text-[15px] font-semibold leading-snug text-foreground">
              {result.deadline}
            </dd>
          </div>
        </div>
      )}

      {result.location && (
        <div className="flex items-start gap-3 py-3.5">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <dt className="text-[13px] font-medium text-muted-foreground">
              {t("location")}
            </dt>
            <dd className="mt-0.5 text-[15px] font-semibold leading-snug text-foreground">
              {result.location}
            </dd>
          </div>
        </div>
      )}

      {safeUrl && hostname && (
        <div className="flex items-start gap-3 py-3.5">
          <Globe
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <dt className="text-[13px] font-medium text-muted-foreground">
              {t("sourceWebsite")}
            </dt>
            <dd className="mt-0.5">
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link inline-flex max-w-full items-center gap-1 text-[15px] font-semibold text-scholar-blue-dark transition-colors hover:text-scholar-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scholar-blue dark:text-sky-300"
              >
                <span className="truncate underline decoration-scholar-blue/35 underline-offset-4 group-hover/link:decoration-scholar-blue">
                  {hostname}
                </span>
                <ArrowUpRight
                  className="size-3.5 shrink-0 transition-transform duration-150 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover/link:-translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </dd>
          </div>
        </div>
      )}
    </dl>
  );
}
