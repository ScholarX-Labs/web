import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SITE_CONTENT, siteContentSchema } from "./site-content";

describe("SITE_CONTENT configuration", () => {
  it("parses cleanly against siteContentSchema", () => {
    const parsed = siteContentSchema.safeParse(SITE_CONTENT);
    assert.equal(parsed.success, true);
  });

  it("exposes expected verified impact metrics and Summit 2027 date", () => {
    assert.equal(SITE_CONTENT.summit.edition, "2027");
    assert.equal(SITE_CONTENT.summit.isoDate, "2027-07-20");
    assert.equal(SITE_CONTENT.impactMetrics.length, 4);
  });

  it("rejects malformed ISO dates before deploy", () => {
    const invalid = {
      ...SITE_CONTENT,
      summit: {
        ...SITE_CONTENT.summit,
        isoDate: "20-07-2027",
      },
    };
    const parsed = siteContentSchema.safeParse(invalid);
    assert.equal(parsed.success, false);
  });

  it("rejects non-http(s) social URLs", () => {
    const invalid = {
      ...SITE_CONTENT,
      socialLinks: {
        ...SITE_CONTENT.socialLinks,
        linkedin: "javascript:alert(1)",
      },
    };
    const parsed = siteContentSchema.safeParse(invalid);
    assert.equal(parsed.success, false);
  });
});
