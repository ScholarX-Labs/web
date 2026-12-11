import type { SiteContentConfig } from "@/config/site-content";
import { ROUTES } from "@/lib/routes";

export type BootcampCohortConfig = SiteContentConfig["bootcampCohort"];

export const BOOTCAMP_SECTION_IDS = {
  HERO: "bootcamp-hero",
  PROGRAMS: "bootcamp-programs",
  AUDIENCE: "who-is-this-for",
  OUTCOMES: "what-you-will-learn",
  CURRICULUM: "whats-inside",
  APPROACH: "scholarx-approach",
  TESTIMONIALS: "bootcamp-testimonials",
  NEXT_COHORT: "next-cohort",
  FAQ: "bootcamp-faq",
  CLOSING: "bootcamp-closing",
} as const;

export interface BootcampApplyResolution {
  kind: "apply" | "waitlist";
  href: string;
  external: boolean;
  labelKey: "applyNow" | "joinWaitlist";
  isClosed: boolean;
}

export interface ResolvedBootcampApplyProps {
  href: string;
  external: boolean;
  label: string;
}

export interface CohortDetailRow {
  key: "cohort" | "startDate" | "duration" | "format" | "seats" | "price";
  label: string;
  value: string;
}

export interface CohortDetailLabels {
  cohort: string;
  startDate: string;
  duration: string;
  format: string;
  seats: string;
  price: string;
}

export interface BuildCohortDetailRowsOptions {
  labels: CohortDetailLabels;
  durationValue: string;
  formatValue: string;
  startDateValue: string | null;
  seatsValue: string | null;
  priceValue: string | null;
}

/**
 * Pure policy function deciding destination and copy for every Bootcamp CTA.
 * Guarantees that closed cohorts never route users to an active application form.
 */
export function resolveBootcampApplyAction(
  cohort: BootcampCohortConfig,
): BootcampApplyResolution {
  if (cohort.status === "open") {
    const externalUrl = cohort.applyUrl;
    return {
      kind: "apply",
      href: externalUrl ?? ROUTES.COURSES,
      external: Boolean(externalUrl),
      labelKey: "applyNow",
      isClosed: false,
    };
  }

  return {
    kind: "waitlist",
    href: `${ROUTES.CONTACT}?inquiry=bootcamp`,
    external: false,
    labelKey: "joinWaitlist",
    isClosed: cohort.status === "closed",
  };
}

/**
 * Pure presenter building structured metadata rows for the Next Cohort summary card.
 */
export function buildCohortDetailRows(
  cohort: BootcampCohortConfig,
  options: BuildCohortDetailRowsOptions,
): CohortDetailRow[] {
  const rows: CohortDetailRow[] = [
    { key: "cohort", label: options.labels.cohort, value: cohort.name },
  ];

  if (options.startDateValue) {
    rows.push({
      key: "startDate",
      label: options.labels.startDate,
      value: options.startDateValue,
    });
  }

  rows.push(
    {
      key: "duration",
      label: options.labels.duration,
      value: options.durationValue,
    },
    {
      key: "format",
      label: options.labels.format,
      value: options.formatValue,
    },
  );

  if (options.seatsValue) {
    rows.push({
      key: "seats",
      label: options.labels.seats,
      value: options.seatsValue,
    });
  }

  if (options.priceValue) {
    rows.push({
      key: "price",
      label: options.labels.price,
      value: options.priceValue,
    });
  }

  return rows;
}
