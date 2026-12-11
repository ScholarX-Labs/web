import {
  SITE_CONTENT,
  type ImpactMetricConfig,
  type SiteContentConfig,
} from "@/config/site-content";
import { Categories, Funding } from "@/lib/opportunities/types";
import { ROUTES } from "@/lib/routes";

export type DiscoverChipKey =
  | "scholarships"
  | "fellowships"
  | "erasmus"
  | "exchanges";

export interface DiscoverChipLink {
  key: DiscoverChipKey;
  href: string;
}

export interface HomeViewModel {
  discoverChips: readonly DiscoverChipLink[];
  communityDestination: string;
  summit: SiteContentConfig["summit"];
  impactMetrics: readonly ImpactMetricConfig[];
}

export function getHomeViewModel(): HomeViewModel {
  const discoverChips: readonly DiscoverChipLink[] = [
    {
      key: "scholarships",
      href: `${ROUTES.OPPORTUNITIES}?category=${Categories.Academic}`,
    },
    {
      key: "fellowships",
      href: `${ROUTES.OPPORTUNITIES}?fund_type=${Funding.FullyFunded}`,
    },
    {
      key: "erasmus",
      href: `${ROUTES.OPPORTUNITIES}?q=Erasmus`,
    },
    {
      key: "exchanges",
      href: `${ROUTES.OPPORTUNITIES}?q=exchange`,
    },
  ];

  const communityDestination =
    SITE_CONTENT.socialLinks.whatsappChannel ??
    SITE_CONTENT.socialLinks.instagram;

  return {
    discoverChips,
    communityDestination,
    summit: SITE_CONTENT.summit,
    impactMetrics: SITE_CONTENT.impactMetrics,
  };
}
