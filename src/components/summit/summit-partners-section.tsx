import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";
import { SUMMIT_PARTNERS } from "@/config/summit-speakers";

export async function SummitPartnersSection() {
  if (SUMMIT_PARTNERS.length === 0) {
    return null;
  }

  const t = await getTranslations("summit.partners");

  return (
    <SectionShell id="summit-partners" ariaLabelledBy="summit-partners-heading">
      <div className="flex flex-col gap-8">
        <SectionHeading
          id="summit-partners-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
        />
        <ul className="grid grid-cols-2 items-center gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {SUMMIT_PARTNERS.map((partner) => (
            <li
              key={partner.id}
              className="flex items-center justify-center rounded-2xl border border-border/60 bg-card p-6"
            >
              <Image
                src={partner.logoUrl}
                alt={partner.name}
                width={140}
                height={48}
                loading="lazy"
                className="h-10 w-auto object-contain grayscale opacity-75 transition-all duration-200 hover:grayscale-0 hover:opacity-100"
              />
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
