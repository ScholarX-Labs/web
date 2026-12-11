"use client";

import { Suspense, type ReactNode } from "react";
import { useQueryStates } from "nuqs";
import {
  hasActiveOpportunityCriteria,
  toOpportunitiesQueryFromState,
} from "@/lib/opportunities/schema";
import { OPPORTUNITY_SEARCH_PARSERS } from "@/lib/opportunities/search-parsers";

function LandingOnlyInner({ children }: { children: ReactNode }) {
  const [searchState] = useQueryStates(OPPORTUNITY_SEARCH_PARSERS);
  const query = toOpportunitiesQueryFromState(searchState);

  if (hasActiveOpportunityCriteria(query)) {
    return null;
  }

  return <>{children}</>;
}

/**
 * Renders landing-only sections (such as Featured Opportunities) only when no
 * search query, filter, or secondary page is active.
 */
export function OpportunitiesLandingOnly({
  initialIsFiltered,
  children,
}: {
  initialIsFiltered: boolean;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={initialIsFiltered ? null : <>{children}</>}>
      <LandingOnlyInner>{children}</LandingOnlyInner>
    </Suspense>
  );
}
