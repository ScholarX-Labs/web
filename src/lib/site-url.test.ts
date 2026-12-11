import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_SITE_URL, resolveSiteUrl } from "./site-url";

describe("resolveSiteUrl", () => {
  it("defaults to https://scholar-x.org when unset or blank", () => {
    assert.equal(resolveSiteUrl(undefined), DEFAULT_SITE_URL);
    assert.equal(resolveSiteUrl(""), DEFAULT_SITE_URL);
    assert.equal(resolveSiteUrl("   "), DEFAULT_SITE_URL);
  });

  it("normalizes valid http/https URLs to their origin without trailing slash", () => {
    assert.equal(
      resolveSiteUrl("https://scholar-x.org/some/path?ref=1"),
      "https://scholar-x.org",
    );
    assert.equal(
      resolveSiteUrl("https://preview.scholar-x.org/"),
      "https://preview.scholar-x.org",
    );
    assert.equal(
      resolveSiteUrl("http://localhost:3000/"),
      "http://localhost:3000",
    );
  });

  it("falls back safely on invalid or non-http(s) URLs", () => {
    assert.equal(resolveSiteUrl("not-a-url"), DEFAULT_SITE_URL);
    assert.equal(resolveSiteUrl("javascript:alert(1)"), DEFAULT_SITE_URL);
    assert.equal(resolveSiteUrl("ftp://scholar-x.org"), DEFAULT_SITE_URL);
  });
});
