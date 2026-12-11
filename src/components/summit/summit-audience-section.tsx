import { getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";

export async function SummitAudienceSection() {
  const t = await getTranslations("summit.audience");

  return (
    <SectionShell
      id="who-is-it-for"
      ariaLabelledBy="summit-audience-heading"
      surface="muted"
    >
      <SectionHeading
        id="summit-audience-heading"
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
      />
    </SectionShell>
  );
}
