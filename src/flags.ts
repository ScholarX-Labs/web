import { flag } from "flags/next";
import type { StatsigUser } from "@flags-sdk/statsig";
import { SITE_CONTENT } from "@/config/site-content";
import {
  DEFAULT_HOMEPAGE_VERSION,
  isHomepageVersion,
  type HomepageVersion,
} from "@/lib/home/homepage-versions";
import { identifyStatsigUser } from "@/lib/flags/identify";
import { createSafeStatsigGateAdapter } from "@/lib/flags/statsig-adapter";

function readExplicitHomepageVersionEnv(): HomepageVersion | undefined {
  const raw =
    process.env.HOMEPAGE_VERSION ?? process.env.NEXT_PUBLIC_HOMEPAGE_VERSION;
  if (typeof raw !== "string") return undefined;
  const normalized = raw.trim().toLowerCase();
  return isHomepageVersion(normalized) ? normalized : undefined;
}

/**
 * Controls which homepage version is served on `/` and `/ar`.
 * Statsig Feature Gate key: `homepage_v3_enabled` (true -> "v3", false -> "v2").
 * Infrastructure env override (`HOMEPAGE_VERSION`) takes precedence if set.
 */
export const homepageVersionFlag = flag<HomepageVersion, StatsigUser>({
  key: "homepage_v3_enabled",
  description:
    "Serve Homepage 3.0 (v3) instead of the current homepage (v2) on / and /ar.",
  defaultValue: DEFAULT_HOMEPAGE_VERSION,
  options: [
    { label: "Current (v2)", value: "v2" },
    { label: "Homepage 3.0 (v3)", value: "v3" },
  ],
  identify: identifyStatsigUser,
  adapter: createSafeStatsigGateAdapter<HomepageVersion>({
    envOverride: readExplicitHomepageVersionEnv,
    map: (gate) => (gate.value ? "v3" : "v2"),
    fallback: () => DEFAULT_HOMEPAGE_VERSION,
  }),
});

/**
 * Controls visibility of the Student Stories section on Homepage 3.0.
 * Statsig Feature Gate key: `v3_student_stories_enabled`.
 */
export const v3StudentStoriesFlag = flag<boolean, StatsigUser>({
  key: "v3_student_stories_enabled",
  description: "Show the Student Stories section on Homepage 3.0.",
  defaultValue: true,
  options: [
    { label: "Hidden", value: false },
    { label: "Visible", value: true },
  ],
  identify: identifyStatsigUser,
  adapter: createSafeStatsigGateAdapter<boolean>({
    map: (gate) => gate.value,
    fallback: () => true,
  }),
});

/**
 * Controls visibility of legal support links in the site-wide Footer.
 * Statsig Feature Gate key: `show_legal_links`.
 */
export const showLegalLinksFlag = flag<boolean, StatsigUser>({
  key: "show_legal_links",
  description:
    "Show legal links (Terms, Privacy, Cookies) in the site-wide footer.",
  defaultValue: SITE_CONTENT.featureFlags.showLegalLinks,
  options: [
    { label: "Hidden", value: false },
    { label: "Visible", value: true },
  ],
  identify: identifyStatsigUser,
  adapter: createSafeStatsigGateAdapter<boolean>({
    map: (gate) => gate.value,
    fallback: () => SITE_CONTENT.featureFlags.showLegalLinks,
  }),
});

/**
 * Operational kill-switch for AI-powered opportunity search.
 * Statsig Feature Gate key: `ai_search_enabled`.
 */
export const aiSearchEnabledFlag = flag<boolean, StatsigUser>({
  key: "ai_search_enabled",
  description: "Enable AI-powered opportunity search across ScholarX.",
  defaultValue: true,
  options: [
    { label: "Disabled", value: false },
    { label: "Enabled", value: true },
  ],
  identify: identifyStatsigUser,
  adapter: createSafeStatsigGateAdapter<boolean>({
    map: (gate) => gate.value,
    fallback: () => true,
  }),
});

export const marketingFlags = [
  homepageVersionFlag,
  v3StudentStoriesFlag,
  showLegalLinksFlag,
] as const;
