import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hasActiveOpportunityCriteria,
  isUpcomingOpportunityDeadline,
  normalizeOpportunitiesSearchParams,
  serializeOpportunitiesQueryKey,
  toOpportunitiesQueryFromState,
  toOpportunitiesUrlSearchParams,
} from "../schema";
import { formatOpportunityTagLabel } from "../labels";

describe("opportunities schema helpers", () => {
  it("normalizes raw search params with whitelisting, trimming, and bounds", () => {
    const query = normalizeOpportunitiesSearchParams({
      q: "  Erasmus+   ",
      page: "3.8",
      category: ["academic", "non_academic", "academic"],
      fund_type: "fully_funded, partially_funded",
      target_segment: "graduate",
      ignored_param: "should_not_exist",
    });

    assert.deepEqual(query, {
      page: 3,
      per_page: 12,
      query: "Erasmus+",
      category: "academic,non_academic",
      fund_type: "fully_funded,partially_funded",
      target_segment: "graduate",
    });
    assert.equal("ignored_param" in query, false);
  });

  it("clamps invalid and oversized page numbers", () => {
    assert.equal(normalizeOpportunitiesSearchParams({ page: "-5" }).page, 1);
    assert.equal(normalizeOpportunitiesSearchParams({ page: "abc" }).page, 1);
    assert.equal(
      normalizeOpportunitiesSearchParams({ page: "99999" }).page,
      1000,
    );
  });

  it("produces identical query keys between SSR params and client nuqs state", () => {
    const ssrQuery = normalizeOpportunitiesSearchParams({
      q: "fellowship",
      page: "2",
      category: "academic",
      subtype: "phd,masters",
      fund_type: "fully_funded",
      target_segment: "graduate",
    });

    const clientQuery = toOpportunitiesQueryFromState({
      q: "  fellowship ",
      page: 2,
      category: ["academic"],
      subtype: ["phd", "masters"],
      fund_type: ["fully_funded"],
      target_segment: ["graduate"],
    });

    assert.deepEqual(clientQuery, ssrQuery);
    assert.equal(
      serializeOpportunitiesQueryKey(clientQuery),
      serializeOpportunitiesQueryKey(ssrQuery),
    );
  });

  it("serializes upstream URLSearchParams consistently", () => {
    const params = toOpportunitiesUrlSearchParams({
      query: "climate",
      page: 2,
      per_page: 12,
      fund_type: "fully_funded",
    });

    assert.equal(params.get("q"), "climate");
    assert.equal(params.get("page"), "2");
    assert.equal(params.get("per_page"), "12");
    assert.equal(params.get("fund_type"), "fully_funded");
  });

  it("detects active opportunity criteria correctly", () => {
    assert.equal(
      hasActiveOpportunityCriteria({ page: 1, per_page: 12 }),
      false,
    );
    assert.equal(
      hasActiveOpportunityCriteria({ page: 2, per_page: 12 }),
      true,
    );
    assert.equal(
      hasActiveOpportunityCriteria({ page: 1, per_page: 12, query: "ai" }),
      true,
    );
    assert.equal(
      hasActiveOpportunityCriteria({
        page: 1,
        per_page: 12,
        category: "academic",
      }),
      true,
    );
  });

  it("filters upcoming vs expired deadlines against start of today UTC", () => {
    const now = new Date("2026-11-28T15:30:00Z");

    assert.equal(isUpcomingOpportunityDeadline("2026-11-28", now), true);
    assert.equal(isUpcomingOpportunityDeadline("2027-01-13", now), true);
    assert.equal(isUpcomingOpportunityDeadline("2026-11-27", now), false);
    assert.equal(isUpcomingOpportunityDeadline("invalid-date", now), false);
    assert.equal(isUpcomingOpportunityDeadline(undefined, now), false);
  });

  it("formats known and unseen opportunity tag labels without leaking translation keys", () => {
    const dict: Record<string, string> = {
      fellowship: "Fellowship",
      summer_school: "Summer School",
      stipend: "Stipend",
    };
    const tValues = Object.assign((k: string) => dict[k] ?? k, {
      has: (k: string) => k in dict,
    });

    assert.equal(formatOpportunityTagLabel("fellowship", tValues), "Fellowship");
    assert.equal(
      formatOpportunityTagLabel("Summer-School", tValues),
      "Summer School",
    );
    assert.equal(formatOpportunityTagLabel("stipend", tValues), "Stipend");
    assert.equal(
      formatOpportunityTagLabel("travel_grant", tValues),
      "Travel Grant",
    );
    assert.equal(formatOpportunityTagLabel("  ", tValues), "");
  });
});
