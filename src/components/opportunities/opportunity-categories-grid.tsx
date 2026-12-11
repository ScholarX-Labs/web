import {
  Award,
  Briefcase,
  Compass,
  Globe2,
  GraduationCap,
  HeartHandshake,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PillarCard } from "@/components/marketing";
import { Categories, OpportunityType } from "@/lib/opportunities/types";
import { ROUTES } from "@/lib/routes";

const CATEGORY_CARDS = [
  {
    key: "scholarships",
    icon: GraduationCap,
    href: `${ROUTES.OPPORTUNITIES}?category=${Categories.Academic}`,
  },
  {
    key: "fellowships",
    icon: Award,
    href: `${ROUTES.OPPORTUNITIES}?q=fellowship`,
  },
  {
    key: "exchanges",
    icon: Globe2,
    href: `${ROUTES.OPPORTUNITIES}?subtype=${OpportunityType.Camp}`,
  },
  {
    key: "erasmus",
    icon: Compass,
    href: `${ROUTES.OPPORTUNITIES}?q=Erasmus%2B`,
  },
  {
    key: "esc",
    icon: HeartHandshake,
    href: `${ROUTES.OPPORTUNITIES}?subtype=${OpportunityType.Volunteering}`,
  },
  {
    key: "other",
    icon: Briefcase,
    href: `${ROUTES.OPPORTUNITIES}?category=${Categories.NonAcademic}`,
  },
] as const;

export async function OpportunityCategoriesGrid() {
  const t = await getTranslations("opportunities.categories");

  return (
    <section
      aria-labelledby="opportunity-categories-heading"
      className="border-t border-border/50 bg-background py-14"
    >
      <div className="container mx-auto px-6 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-col gap-1 text-start">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-hero-blue)]">
            {t("eyebrow")}
          </p>
          <h2
            id="opportunity-categories-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            {t("title")}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_CARDS.map(({ key, icon: Icon, href }) => (
            <PillarCard
              key={key}
              icon={<Icon className="size-5" />}
              title={t(`items.${key}.title`)}
              body={t(`items.${key}.body`)}
              cta={{
                label: t(`items.${key}.title`),
                href,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
