import { SITE_CONTENT } from "@/config/site-content";
import { getSiteUrl } from "@/lib/site-url";

export function serializeOrganizationJsonLd(
  siteUrl: string = getSiteUrl(),
): string {
  const sameAs = [
    SITE_CONTENT.socialLinks.linkedin,
    SITE_CONTENT.socialLinks.facebook,
    SITE_CONTENT.socialLinks.instagram,
    ...(SITE_CONTENT.socialLinks.whatsappChannel
      ? [SITE_CONTENT.socialLinks.whatsappChannel]
      : []),
  ];

  const payload = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ScholarX",
    url: siteUrl,
    logo: `${siteUrl}/ScholarX-Logo-horizontal-Blue-Solid-Small_ScholarX.png`,
    description:
      "ScholarX helps students discover global opportunities, prepare stronger applications, and turn their ambition into real opportunities.",
    sameAs,
    contactPoint: [
      {
        "@type": "ContactPoint",
        email: SITE_CONTENT.contactInfo.email,
        contactType: "customer support",
        availableLanguage: ["English", "Arabic"],
      },
    ],
  };

  // Escape '<' to prevent </script> breakout in inline JSON-LD.
  return JSON.stringify(payload).replaceAll("<", "\\u003c");
}
