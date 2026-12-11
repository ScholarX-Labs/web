import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { serializeOrganizationJsonLd } from "./structured-data";

describe("serializeOrganizationJsonLd", () => {
  it("emits valid Organization JSON-LD pointing to scholar-x.org", () => {
    const raw = serializeOrganizationJsonLd("https://scholar-x.org");
    const parsed = JSON.parse(raw);

    assert.equal(parsed["@context"], "https://schema.org");
    assert.equal(parsed["@type"], "Organization");
    assert.equal(parsed.name, "ScholarX");
    assert.equal(parsed.url, "https://scholar-x.org");
    assert.ok(Array.isArray(parsed.sameAs));
    assert.ok(parsed.sameAs.length >= 3);
  });

  it("escapes '<' characters to prevent script breakout", () => {
    const raw = serializeOrganizationJsonLd("https://scholar-x.org/</script>");
    assert.equal(raw.includes("</script>"), false);
  });
});
