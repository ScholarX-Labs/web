import Image from "next/image";
import { Award, Database, MapPin, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  SectionHeading,
  SectionShell,
  StatBlock,
} from "@/components/marketing";
import type { ImpactMetricConfig } from "@/config/site-content";
import type { Locale } from "@/lib/i18n/locales";

const METRIC_ICONS = {
  studentsReached: Users,
  ambassadors: Award,
  governorates: MapPin,
  communityContacts: Database,
} as const;

export async function ImpactSection({
  locale,
  metrics,
}: {
  locale: Locale;
  metrics: readonly ImpactMetricConfig[];
}) {
  const t = await getTranslations({ locale, namespace: "home.impact" });

  return (
    <SectionShell
      id="impact"
      ariaLabelledBy="impact-heading"
      containerWidth="wide"
      className="relative overflow-hidden border-b border-border/50 bg-[linear-gradient(180deg,#DFF0FA_0%,#F2F8FC_55%,#FFFFFF_100%)] dark:bg-none dark:bg-background"
    >
      {/* Subtle static ScholarX watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-24 top-16 size-80 opacity-[0.045] dark:opacity-[0.05]"
      >
        <Image
          src="/ScholarX-Logo-Icon-Blue_ScholarX.svg"
          alt=""
          width={320}
          height={320}
          className="size-full object-contain"
        />
      </div>

      <div className="relative z-10 flex flex-col gap-12">
        <div className="flex max-w-3xl flex-col gap-4 text-start">
          <SectionHeading
            id="impact-heading"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("paragraph1")}
          />
          <p className="text-base leading-relaxed text-muted-foreground">
            {t("paragraph2")}
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric, idx) => {
            const Icon =
              METRIC_ICONS[metric.id as keyof typeof METRIC_ICONS] ?? Users;
            const accent = idx % 2 === 1 ? "orange" : "blue";

            return (
              <li key={metric.id} className="h-full">
                <StatBlock
                  value={metric.value}
                  suffix={metric.suffix}
                  label={t(`metrics.${metric.id}`)}
                  icon={<Icon className="size-6" aria-hidden="true" />}
                  accent={accent}
                  delayMs={idx * 90}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </SectionShell>
  );
}

export default ImpactSection;
