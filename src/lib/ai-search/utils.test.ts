import assert from "node:assert/strict";
import test from "node:test";
import {
  getOpportunityCategory,
  getSafeExternalUrl,
  getSafeHostname,
} from "./utils";

test("getSafeExternalUrl allows only http/https URLs", () => {
  assert.equal(
    getSafeExternalUrl("https://www.daad.de/en/"),
    "https://www.daad.de/en/",
  );
  assert.equal(
    getSafeExternalUrl("http://scholarx.org/apply"),
    "http://scholarx.org/apply",
  );
  assert.equal(getSafeExternalUrl("javascript:alert(1)"), null);
  assert.equal(getSafeExternalUrl("not-a-url"), null);
  assert.equal(getSafeExternalUrl(""), null);
  assert.equal(getSafeExternalUrl(null), null);
});

test("getSafeHostname extracts clean hostname without www prefix", () => {
  assert.equal(getSafeHostname("https://www.daad.de/en/"), "daad.de");
  assert.equal(getSafeHostname("https://opportunities.eu/path"), "opportunities.eu");
  assert.equal(getSafeHostname("daad.de"), null);
  assert.equal(getSafeHostname("javascript:void(0)"), null);
});

test("getOpportunityCategory resolves category then first tag", () => {
  assert.equal(
    getOpportunityCategory({
      title: "A",
      description: "B",
      category: "Scholarship",
      tags: ["Fellowship"],
    }),
    "Scholarship",
  );
  assert.equal(
    getOpportunityCategory({
      title: "A",
      description: "B",
      tags: ["Fellowship", "Grant"],
    }),
    "Fellowship",
  );
  assert.equal(
    getOpportunityCategory({
      title: "A",
      description: "B",
    }),
    null,
  );
});
