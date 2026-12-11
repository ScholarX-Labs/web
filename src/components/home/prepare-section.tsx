import Image from "next/image";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionHeading, SectionShell } from "@/components/marketing";
import type { Locale } from "@/lib/i18n/locales";
import { Link } from "@/lib/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const TRACKS = [
  {
    key: "bootcamp",
    icon: GraduationCap,
    href: ROUTES.BOOTCAMP,
    badgeClass:
      "bg-[var(--color-hero-blue)]/12 text-[var(--color-hero-blue-text)] ring-1 ring-[var(--color-hero-blue)]/25 dark:bg-sky-400/12 dark:text-sky-300 dark:ring-sky-400/25",
  },
  {
    key: "workshops",
    icon: BookOpen,
    href: ROUTES.COURSES,
    badgeClass:
      "bg-[var(--color-hero-orange)]/12 text-[var(--color-hero-orange-text)] ring-1 ring-[var(--color-hero-orange)]/25 dark:bg-orange-400/12 dark:text-[#ff8b66] dark:ring-orange-400/25",
  },
] as const;

export async function PrepareSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.prepare" });

  return (
    <SectionShell
      id="prepare"
      ariaLabelledBy="prepare-heading"
      containerWidth="wide"
      className="border-b border-border/50 bg-white dark:bg-background"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <div className="sx-photo-bezel rounded-[1.75rem] p-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] bg-muted">
              <Image
                src="/about/img-1.png"
                alt={t("imageAlt")}
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 text-start lg:col-span-6">
          <div className="flex flex-col gap-3">
            <SectionHeading
              id="prepare-heading"
              eyebrow={t("eyebrow")}
              title={t("title")}
              description={t("subtitle")}
            />
            <p className="text-base leading-relaxed text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {TRACKS.map(({ key, icon: Icon, href, badgeClass }) => (
              <Link
                key={key}
                href={href}
                className="sx-glass-surface sx-card-lift group flex min-h-14 items-start justify-between gap-4 rounded-3xl p-5 text-start hover:border-[var(--color-hero-blue)]/45 hover:shadow-[0_24px_54px_-24px_rgba(51,153,204,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)] sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <span
                    className={cn(
                      "mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-2xl",
                      badgeClass,
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-lg font-bold text-foreground">
                      {t(`cards.${key}.title`)}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t(`cards.${key}.body`)}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-hero-blue-text)] dark:text-sky-300">
                      <span>{t(`cards.${key}.cta`)}</span>
                      <ArrowRight
                        className="size-4 transition-transform duration-150 ease-[var(--ease-ui)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
