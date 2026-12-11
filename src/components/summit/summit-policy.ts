import type { SiteContentConfig } from "@/config/site-content";
import { ROUTES } from "@/lib/routes";

export type SummitConfig = SiteContentConfig["summit"];

export interface SummitCtaResolution {
  kind: SummitConfig["registrationStatus"];
  labelKey: "register" | "waitlist" | "stayUpdated";
  href: string;
  external: boolean;
}

/**
 * Pure state-machine resolver for ScholarX Summit CTAs.
 * Switching `SITE_CONTENT.summit.registrationStatus` updates every CTA on the page.
 */
export function resolveSummitCtaAction(
  summit: SummitConfig,
): SummitCtaResolution {
  if (summit.registrationStatus === "open") {
    return {
      kind: "open",
      labelKey: "register",
      href: summit.ticketUrl ?? `${ROUTES.CONTACT}?inquiry=summit`,
      external: Boolean(summit.ticketUrl),
    };
  }

  if (summit.registrationStatus === "waitlist") {
    return {
      kind: "waitlist",
      labelKey: "waitlist",
      href: summit.ticketUrl ?? `${ROUTES.CONTACT}?inquiry=summit`,
      external: Boolean(summit.ticketUrl),
    };
  }

  return {
    kind: "closed",
    labelKey: "stayUpdated",
    href: "#stay-updated",
    external: false,
  };
}

export function serializeSummitEventJsonLd(
  summit: SummitConfig,
  siteUrl: string,
): string {
  const payload: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `ScholarX Summit ${summit.edition}`,
    startDate: summit.isoDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    organizer: {
      "@type": "Organization",
      name: "ScholarX",
      url: siteUrl,
    },
    url: `${siteUrl}${ROUTES.SUMMIT}`,
  };

  if (summit.locationName) {
    payload.location = {
      "@type": "Place",
      name: summit.locationName,
    };
  }

  // Escape '<' to prevent </script> breakout in inline JSON-LD.
  return JSON.stringify(payload).replaceAll("<", "\\u003c");
}
