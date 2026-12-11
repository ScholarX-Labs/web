import {
  Funding,
  FundingColors,
  OpportunityType,
  OpportunityTypeColors,
} from "./types";

export interface BadgeToneClasses {
  bg: string;
  text: string;
  border: string;
}

export const COLOR_MAP: Record<string, BadgeToneClasses> = {
  blue: {
    bg: "bg-blue-500/10 dark:bg-blue-400/15",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-600/20 dark:border-blue-400/30",
  },
  sky: {
    bg: "bg-sky-500/10 dark:bg-sky-400/15",
    text: "text-sky-700 dark:text-sky-300",
    border: "border-sky-600/20 dark:border-sky-400/30",
  },
  teal: {
    bg: "bg-teal-500/10 dark:bg-teal-400/15",
    text: "text-teal-700 dark:text-teal-300",
    border: "border-teal-600/20 dark:border-teal-400/30",
  },
  emerald: {
    bg: "bg-emerald-500/10 dark:bg-emerald-400/15",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-600/20 dark:border-emerald-400/30",
  },
  amber: {
    bg: "bg-amber-500/12 dark:bg-amber-400/15",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-600/25 dark:border-amber-400/30",
  },
  rose: {
    bg: "bg-rose-500/10 dark:bg-rose-400/15",
    text: "text-rose-700 dark:text-rose-300",
    border: "border-rose-600/20 dark:border-rose-400/30",
  },
  cyan: {
    bg: "bg-cyan-500/10 dark:bg-cyan-400/15",
    text: "text-cyan-800 dark:text-cyan-300",
    border: "border-cyan-600/20 dark:border-cyan-400/30",
  },
  slate: {
    bg: "bg-slate-500/10 dark:bg-slate-400/15",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-500/25 dark:border-slate-400/30",
  },
};

const FALLBACK_BADGE_COLORS: BadgeToneClasses = COLOR_MAP.slate;

const EXTRA_SUBTYPE_TONES: Record<string, string> = {
  fellowship: "sky",
  summer_school: "teal",
  scholarship: "blue",
  exchange: "cyan",
  grant: "emerald",
  competition: "amber",
  research: "slate",
  training: "blue",
};

const EXTRA_FUNDING_TONES: Record<string, string> = {
  stipend: "sky",
  grant: "emerald",
  paid: "emerald",
  self_funded: "slate",
  unpaid: "slate",
};

export function getBadgeColors(subtype: OpportunityType | string): BadgeToneClasses {
  const normalized = String(subtype).trim().toLowerCase().replace(/[\s-]+/g, "_");
  const colorBase =
    OpportunityTypeColors[subtype as OpportunityType] ??
    EXTRA_SUBTYPE_TONES[normalized];
  return (colorBase ? COLOR_MAP[colorBase] : undefined) ?? FALLBACK_BADGE_COLORS;
}

export function getFundingBadgeColors(funding: Funding | string): BadgeToneClasses {
  const normalized = String(funding).trim().toLowerCase().replace(/[\s-]+/g, "_");
  const colorBase =
    FundingColors[funding as Funding] ?? EXTRA_FUNDING_TONES[normalized];
  return (colorBase ? COLOR_MAP[colorBase] : undefined) ?? FALLBACK_BADGE_COLORS;
}
