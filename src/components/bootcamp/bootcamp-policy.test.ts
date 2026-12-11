import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SITE_CONTENT } from "@/config/site-content";
import { ROUTES } from "@/lib/routes";
import { resolveBootcampApplyAction } from "./bootcamp-policy";

describe("resolveBootcampApplyAction", () => {
  it("routes open cohorts with an external applyUrl to that external form", () => {
    const result = resolveBootcampApplyAction({
      ...SITE_CONTENT.bootcampCohort,
      status: "open",
      applyUrl: "https://forms.scholar-x.org/bootcamp",
    });

    assert.equal(result.kind, "apply");
    assert.equal(result.labelKey, "applyNow");
    assert.equal(result.href, "https://forms.scholar-x.org/bootcamp");
    assert.equal(result.external, true);
    assert.equal(result.isClosed, false);
  });

  it("routes open cohorts without an external applyUrl to internal courses flow", () => {
    const result = resolveBootcampApplyAction({
      ...SITE_CONTENT.bootcampCohort,
      status: "open",
      applyUrl: null,
    });

    assert.equal(result.kind, "apply");
    assert.equal(result.href, ROUTES.COURSES);
    assert.equal(result.external, false);
  });

  it("prevents applying to closed cohorts and routes to bootcamp waitlist", () => {
    const result = resolveBootcampApplyAction({
      ...SITE_CONTENT.bootcampCohort,
      status: "closed",
      applyUrl: "https://forms.scholar-x.org/old-cohort",
    });

    assert.equal(result.kind, "waitlist");
    assert.equal(result.labelKey, "joinWaitlist");
    assert.equal(result.href, `${ROUTES.CONTACT}?inquiry=bootcamp`);
    assert.equal(result.external, false);
    assert.equal(result.isClosed, true);
  });
});
