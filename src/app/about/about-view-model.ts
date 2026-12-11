import {
  BookOpen,
  Compass,
  GraduationCap,
  Lightbulb,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { SITE_CONTENT } from "@/config/site-content";
import type { Locale } from "@/lib/i18n/locales";

export type AboutSurfaceVariant = "white" | "tinted" | "navy";

export type AboutIconKey =
  | "compass"
  | "graduationCap"
  | "sparkles"
  | "bookOpen"
  | "lightbulb";

export interface AboutPartnerItem {
  readonly key:
    | "microsoft"
    | "ashoka"
    | "usState"
    | "erasmus"
    | "youthInstitutions";
}

export interface AboutBeliefItem {
  readonly key: "access" | "preparation" | "agency";
  readonly indexLabel: string;
  readonly icon: AboutIconKey;
}

export interface AboutEcosystemPillar {
  readonly key: "discover" | "prepare" | "achieve";
  readonly icon: AboutIconKey;
}

export interface AboutTimelineMilestone {
  readonly key: "m2022" | "m2023" | "m2024" | "m2025" | "today";
  readonly tone: "default" | "highlight";
}

export interface AboutMediaAsset {
  readonly src: string;
  readonly altKey: string;
}

export interface AboutMetricBadge {
  readonly formattedValue: string;
}

export const ABOUT_ICON_REGISTRY: Readonly<Record<AboutIconKey, LucideIcon>> = {
  compass: Compass,
  graduationCap: GraduationCap,
  sparkles: Sparkles,
  bookOpen: BookOpen,
  lightbulb: Lightbulb,
};

export const ABOUT_PARTNERS: readonly AboutPartnerItem[] = [
  { key: "microsoft" },
  { key: "ashoka" },
  { key: "usState" },
  { key: "erasmus" },
  { key: "youthInstitutions" },
] as const;

export const ABOUT_BELIEFS: readonly AboutBeliefItem[] = [
  { key: "access", indexLabel: "01", icon: "compass" },
  { key: "preparation", indexLabel: "02", icon: "graduationCap" },
  { key: "agency", indexLabel: "03", icon: "sparkles" },
] as const;

export const ABOUT_ECOSYSTEM_PILLARS: readonly AboutEcosystemPillar[] = [
  { key: "discover", icon: "compass" },
  { key: "prepare", icon: "bookOpen" },
  { key: "achieve", icon: "lightbulb" },
] as const;

export const ABOUT_TIMELINE_MILESTONES: readonly AboutTimelineMilestone[] = [
  { key: "m2022", tone: "default" },
  { key: "m2023", tone: "default" },
  { key: "m2024", tone: "default" },
  { key: "m2025", tone: "default" },
  { key: "today", tone: "highlight" },
] as const;

export const ABOUT_MEDIA = {
  founderPortrait: {
    src: "/about/founder-1.png",
    altKey: "imageAlt",
  },
  communityGroup: {
    src: "/about/img-2.png",
    altKey: "gallery.img2Alt",
  },
} as const satisfies Record<string, AboutMediaAsset>;

/**
 * Formats the canonical community metric from SITE_CONTENT so About stays
 * synchronized with Homepage 3.0 and avoids conflicting numbers.
 */
export function getAboutCommunityBadgeMetric(locale: Locale): AboutMetricBadge {
  const communityMetric =
    SITE_CONTENT.impactMetrics.find(
      (metric) => metric.id === "communityContacts",
    ) ?? SITE_CONTENT.impactMetrics[0];

  const numberFormatter = new Intl.NumberFormat(
    locale === "ar" ? "ar-EG" : "en-US",
  );

  return {
    formattedValue: `${numberFormatter.format(communityMetric.value)}${communityMetric.suffix}`,
  };
}
