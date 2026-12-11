import { Building2, GraduationCap, Handshake, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  PillarCard,
  SectionHeading,
  SectionShell,
} from "@/components/marketing";
import { ROUTES } from "@/lib/routes";
import type { InquiryType } from "../contact.schema";

const CHANNELS: ReadonlyArray<{
  type: InquiryType;
  icon: typeof GraduationCap;
}> = [
  { type: "student_support", icon: GraduationCap },
  { type: "partnership", icon: Handshake },
  { type: "sponsorship", icon: Building2 },
  { type: "general", icon: Mail },
];

export async function ContactChannelsSection() {
  const t = await getTranslations("contact.channels");

  return (
    <SectionShell
      id="contact-channels"
      ariaLabelledBy="contact-channels-heading"
      surface="muted"
    >
      <div className="flex flex-col gap-8">
        <SectionHeading
          id="contact-channels-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map(({ type, icon: Icon }) => (
            <PillarCard
              key={type}
              icon={<Icon className="size-5" />}
              title={t(`items.${type}.title`)}
              body={t(`items.${type}.body`)}
              cta={{
                label: t("cta"),
                href: `${ROUTES.CONTACT}?type=${type}#contact-form`,
              }}
            />
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
