import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SITE_CONTENT } from "@/config/site-content";
import {
  resolveSummitCtaAction,
  serializeSummitEventJsonLd,
} from "./summit-policy";

describe("resolveSummitCtaAction", () => {
  it("returns register CTA when registration is open", () => {
    const result = resolveSummitCtaAction({
      ...SITE_CONTENT.summit,
      registrationStatus: "open",
      ticketUrl: "https://tickets.scholar-x.org/2027",
    });

    assert.equal(result.kind, "open");
    assert.equal(result.labelKey, "register");
    assert.equal(result.href, "https://tickets.scholar-x.org/2027");
    assert.equal(result.external, true);
  });

  it("returns waitlist CTA when registration is waitlist", () => {
    const result = resolveSummitCtaAction({
      ...SITE_CONTENT.summit,
      registrationStatus: "waitlist",
      ticketUrl: null,
    });

    assert.equal(result.kind, "waitlist");
    assert.equal(result.labelKey, "waitlist");
    assert.equal(result.external, false);
  });

  it("anchors to #stay-updated when registration is closed", () => {
    const result = resolveSummitCtaAction({
      ...SITE_CONTENT.summit,
      registrationStatus: "closed",
    });

    assert.equal(result.kind, "closed");
    assert.equal(result.labelKey, "stayUpdated");
    assert.equal(result.href, "#stay-updated");
    assert.equal(result.external, false);
  });
});

describe("serializeSummitEventJsonLd", () => {
  it("emits valid Event JSON-LD and escapes '<' against script breakout", () => {
    const jsonLd = serializeSummitEventJsonLd(
      {
        ...SITE_CONTENT.summit,
        locationName: "Cairo </script><script>alert(1)</script>",
      },
      "https://scholar-x.org",
    );

    assert.equal(jsonLd.includes("</script>"), false);
    const parsed = JSON.parse(jsonLd);
    assert.equal(parsed["@type"], "Event");
    assert.equal(parsed.startDate, SITE_CONTENT.summit.isoDate);
    assert.equal(parsed.organizer.url, "https://scholar-x.org");
  });
});
