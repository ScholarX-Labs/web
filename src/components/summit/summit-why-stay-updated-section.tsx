import { getTranslations } from "next-intl/server";
import {
  CtaGroup,
  SectionHeading,
  SectionShell,
} from "@/components/marketing";
import { SITE_CONTENT } from "@/config/site-content";

export async function SummitWhyStayUpdatedSection() {
  const [tWhy, tStay] = await Promise.all([
    getTranslations("summit.why"),
    getTranslations("summit.stayUpdated"),
  ]);

  const communityDestination =
    SITE_CONTENT.socialLinks.whatsappChannel ??
    SITE_CONTENT.socialLinks.instagram;

  return (
    <>
      <SectionShell id="why-summit" ariaLabelledBy="summit-why-heading">
        <div className="flex max-w-3xl flex-col gap-5 text-start">
          <SectionHeading
            id="summit-why-heading"
            eyebrow={tWhy("eyebrow")}
            title={tWhy("title")}
          />
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {tWhy("paragraph1")}
          </p>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {tWhy("paragraph2")}
          </p>
        </div>
      </SectionShell>

      <SectionShell
        id="stay-updated"
        ariaLabelledBy="summit-stay-updated-heading"
        surface="dark"
        spacing="spacious"
      >
        <div className="flex flex-col items-center gap-6 text-center">
          <SectionHeading
            id="summit-stay-updated-heading"
            eyebrow={tStay("eyebrow")}
            title={tStay("title", { edition: SITE_CONTENT.summit.edition })}
            description={tStay("description")}
            align="center"
            inverted
          />
          <CtaGroup
            primary={{
              label: tStay("cta"),
              href: communityDestination,
              ctaId: "summit_stay_updated_community",
              ctaPlacement: "summit_stay_updated",
              external: true,
            }}
            align="center"
            inverted
          />
          <p className="pt-2 text-sm font-semibold uppercase tracking-[0.18em] text-blue-200">
            {tStay("signOff")}
          </p>
        </div>
      </SectionShell>
    </>
  );
}
