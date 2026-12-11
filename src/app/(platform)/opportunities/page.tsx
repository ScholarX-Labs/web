import { Suspense } from "react";
import Filters from "@/components/opportunities/Filters";
import OpportunitySection from "@/components/opportunities/OpportunitySection";
import OpportunitiesHero from "@/components/opportunities/OpportunitiesHero";
import { FeaturedOpportunitiesStrip } from "@/components/opportunities/featured-opportunities-strip";
import { OpportunitiesAiBanner } from "@/components/opportunities/opportunities-ai-banner";
import { OpportunitiesLandingOnly } from "@/components/opportunities/opportunities-landing-only";
import { OpportunityCategoriesGrid } from "@/components/opportunities/opportunity-categories-grid";
import { OpportunitiesDisclaimer } from "@/components/opportunities/opportunities-disclaimer";
import {
  hasActiveOpportunityCriteria,
  normalizeOpportunitiesSearchParams,
  serializeOpportunitiesQueryKey,
} from "@/lib/opportunities/schema";
import { getOpportunitiesSSR } from "@/lib/opportunities/server";

// Segment configs must be literals for static analysis (no imported values).
export const revalidate = 300;

type SearchParamsInput =
  | Record<string, string | string[] | undefined>
  | undefined;

async function OpportunitiesPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParamsInput>;
}) {
  // Public route: no session gate so crawlers and first-time visitors get HTML.
  const rawParams = (await searchParams) ?? {};
  const query = normalizeOpportunitiesSearchParams(rawParams);
  const data = await getOpportunitiesSSR(query);
  const initialQueryKey = serializeOpportunitiesQueryKey(query);
  const initialIsFiltered = hasActiveOpportunityCriteria(query);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <OpportunitiesHero />

      {/* Scroll-aware floating glass filter dock */}
      <Suspense fallback={null}>
        <Filters />
      </Suspense>

      <OpportunitiesLandingOnly initialIsFiltered={initialIsFiltered}>
        <FeaturedOpportunitiesStrip opportunities={data?.opportunities ?? []} />
      </OpportunitiesLandingOnly>

      {/* Main results grid — immediately below filters when searching/filtering */}
      <div className="flex-1 bg-background">
        <div className="container mx-auto px-6 sm:px-8 lg:px-12">
          <OpportunitySection
            initialData={data}
            initialQueryKey={initialQueryKey}
          />
        </div>
      </div>

      <OpportunitiesAiBanner />
      <OpportunityCategoriesGrid />

      <div className="container mx-auto px-6 pb-12 pt-4 sm:px-8 lg:px-12">
        <OpportunitiesDisclaimer />
      </div>
    </div>
  );
}

export default OpportunitiesPage;
