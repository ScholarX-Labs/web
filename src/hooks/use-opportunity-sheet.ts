"use client";

import { useCallback, useState } from "react";
import {
  trackOpportunityApplyClick,
  trackOpportunityView,
} from "@/lib/opportunities/opportunity-analytics";
import type { Opportunity } from "@/lib/opportunities/types";

export interface ActiveOpportunitySheet {
  opportunity: Opportunity;
  originRect: DOMRect;
  triggerElement: HTMLElement;
}

/**
 * Shared state controller for the hoisted FLIP-animated OpportunityModal.
 */
export function useOpportunitySheet(source: string) {
  const [activeSheet, setActiveSheet] =
    useState<ActiveOpportunitySheet | null>(null);

  const openSheet = useCallback(
    (
      opportunity: Opportunity,
      originRect: DOMRect,
      triggerElement: HTMLElement,
    ) => {
      setActiveSheet({ opportunity, originRect, triggerElement });
      if (opportunity.id) {
        trackOpportunityView(opportunity.id, source);
      }
    },
    [source],
  );

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const handleApply = useCallback(() => {
    if (activeSheet?.opportunity.id) {
      trackOpportunityApplyClick(
        activeSheet.opportunity.id,
        `${source}_modal`,
      );
    }
  }, [activeSheet, source]);

  return { activeSheet, openSheet, closeSheet, handleApply };
}
