import { getTranslations } from "next-intl/server";
import { isUpcomingOpportunityDeadline } from "@/lib/opportunities/schema";
import type { Opportunity } from "@/lib/opportunities/types";
import { FeaturedOpportunitiesGrid } from "./featured-opportunities-grid";

export async function FeaturedOpportunitiesStrip({
  opportunities,
}: {
  opportunities: readonly Opportunity[];
}) {
  const now = new Date();
  const featured = [...opportunities]
    .filter(
      (item) =>
        Boolean(item.id && item.title) &&
        isUpcomingOpportunityDeadline(item.deadline, now),
    )
    .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""))
    .slice(0, 3);

  if (featured.length === 0) {
    return null;
  }

  const t = await getTranslations("opportunities.featured");

  return (
    <section
      aria-labelledby="featured-opportunities-heading"
      className="border-b border-border/50 bg-background py-10"
    >
      <div className="container mx-auto px-6 sm:px-8 lg:px-12">
        <div className="mb-6 flex flex-col gap-1 text-start">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-hero-blue)]">
            {t("eyebrow")}
          </p>
          <h2
            id="featured-opportunities-heading"
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            {t("title")}
          </h2>
        </div>

        <FeaturedOpportunitiesGrid opportunities={featured} />
      </div>
    </section>
  );
}
