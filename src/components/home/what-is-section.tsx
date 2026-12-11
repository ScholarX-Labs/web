import Image from "next/image";
import { Compass, GraduationCap, Trophy } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";
import type { Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    key: "discover",
    number: "01",
    icon: Compass,
    iconBg:
      "bg-[var(--color-hero-blue)]/12 text-[var(--color-hero-blue-text)] ring-[var(--color-hero-blue)]/25 dark:bg-sky-400/12 dark:text-sky-300 dark:ring-sky-400/25",
    numberClass: "text-[var(--color-hero-blue-text)] dark:text-sky-300",
    accentBar: "from-[var(--color-hero-blue)] to-[#67c4f0]",
  },
  {
    key: "prepare",
    number: "02",
    icon: GraduationCap,
    iconBg:
      "bg-[#2563eb]/10 text-[#1d4ed8] ring-[#2563eb]/20 dark:bg-blue-400/12 dark:text-blue-300 dark:ring-blue-400/25",
    numberClass: "text-[#1d4ed8] dark:text-blue-300",
    accentBar: "from-[#2563eb] to-[var(--color-hero-blue)]",
  },
  {
    key: "achieve",
    number: "03",
    icon: Trophy,
    iconBg:
      "bg-[var(--color-hero-orange)]/12 text-[var(--color-hero-orange-text)] ring-[var(--color-hero-orange)]/25 dark:bg-orange-400/12 dark:text-[#ff8b66] dark:ring-orange-400/25",
    numberClass: "text-[var(--color-hero-orange-text)] dark:text-[#ff8b66]",
    accentBar: "from-[var(--color-hero-orange)] to-[#ff9a76]",
  },
] as const;

export async function WhatIsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.whatIs" });

  return (
    <SectionShell
      id="what-is-scholarx"
      ariaLabelledBy="what-is-heading"
      containerWidth="wide"
      className="relative overflow-hidden border-b border-border/50 bg-white dark:bg-background"
    >
      {/* Subtle static brand watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-20 top-12 size-80 opacity-[0.035] dark:opacity-[0.05]"
      >
        <Image
          src="/ScholarX-Logo-Icon-Blue_ScholarX.svg"
          alt=""
          width={320}
          height={320}
          className="size-full object-contain"
        />
      </div>

      <div className="relative z-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="flex flex-col gap-5 text-start lg:col-span-5">
          <SectionHeading
            id="what-is-heading"
            eyebrow={t("eyebrow")}
            title={t("title")}
            description={t("paragraph1")}
          />
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("paragraph2")}
          </p>

          <div className="sx-photo-bezel mt-2 rounded-[1.75rem] p-2">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.25rem] bg-muted">
              <Image
                src="/about/img-students.png"
                alt={t("imageAlt")}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>

        <ol className="flex flex-col gap-4 sm:gap-5 lg:col-span-7">
          {PILLARS.map(
            ({ key, number, icon: Icon, iconBg, numberClass, accentBar }) => (
              <li key={key}>
                <article className="sx-glass-surface relative overflow-hidden rounded-3xl p-6 text-start sm:p-7">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-5 start-0 w-1 rounded-full bg-gradient-to-b",
                      accentBar,
                    )}
                  />
                  <div className="flex items-start gap-4 ps-1 sm:gap-6">
                  <span
                    className={cn(
                      "mt-0.5 flex size-12 shrink-0 items-center justify-center rounded-2xl ring-1",
                      iconBg,
                    )}
                  >
                    <Icon className="size-6" aria-hidden="true" />
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={cn(
                          "font-mono text-xs font-bold tracking-[0.12em] tabular-nums",
                          numberClass,
                        )}
                      >
                        {number}
                      </span>
                      <h3 className="text-xl font-bold tracking-tight text-[var(--color-hero-heading)] sm:text-[1.375rem] dark:text-white">
                        {t(`pillars.${key}.title`)}
                      </h3>
                    </div>
                    <p className="max-w-xl text-sm leading-relaxed text-[var(--color-hero-body)] sm:text-base dark:text-muted-foreground">
                      {t(`pillars.${key}.body`)}
                    </p>
                  </div>
                  </div>
                </article>
              </li>
            ),
          )}
        </ol>
      </div>
    </SectionShell>
  );
}
