import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_HOMEPAGE_VERSION,
  HOMEPAGE_VERSION_REGISTRY,
  getActiveHomepageVersion,
  isHomepageVersion,
  resolveHomepageVersion,
  shouldUseV3Footer,
  shouldUseV3Shell,
} from "./homepage-versions";

describe("homepage-versions registry & resolver", () => {
  it("defaults to v2 when env is unset or invalid", () => {
    assert.equal(DEFAULT_HOMEPAGE_VERSION, "v2");
    assert.equal(getActiveHomepageVersion({}), "v2");
    assert.equal(
      getActiveHomepageVersion({ HOMEPAGE_VERSION: "v99" }),
      "v2",
    );
    assert.equal(resolveHomepageVersion(null), "v2");
    assert.equal(resolveHomepageVersion("  "), "v2");
  });

  it("resolves HOMEPAGE_VERSION and NEXT_PUBLIC_HOMEPAGE_VERSION cleanly", () => {
    assert.equal(getActiveHomepageVersion({ HOMEPAGE_VERSION: "v3" }), "v3");
    assert.equal(
      getActiveHomepageVersion({ NEXT_PUBLIC_HOMEPAGE_VERSION: "v3" }),
      "v3",
    );
    assert.equal(
      getActiveHomepageVersion({ HOMEPAGE_VERSION: " V3 \n" }),
      "v3",
    );
    assert.equal(
      getActiveHomepageVersion({
        HOMEPAGE_VERSION: "v2",
        NEXT_PUBLIC_HOMEPAGE_VERSION: "v3",
      }),
      "v2",
    );
  });

  it("validates version guards and registry metadata", () => {
    assert.equal(isHomepageVersion("v2"), true);
    assert.equal(isHomepageVersion("v3"), true);
    assert.equal(isHomepageVersion("v1"), false);
    assert.equal(HOMEPAGE_VERSION_REGISTRY.v2.usesCustomShell, false);
    assert.equal(HOMEPAGE_VERSION_REGISTRY.v3.usesCustomShell, true);
    assert.equal(HOMEPAGE_VERSION_REGISTRY.v3.previewPath, "/v3");
  });

  it("computes shouldUseV3Shell accurately for localized and preview paths", () => {
    // Active v2: only /v3 and /ar/v3 use the v3 shell
    assert.equal(shouldUseV3Shell("/", "v2"), false);
    assert.equal(shouldUseV3Shell("/ar", "v2"), false);
    assert.equal(shouldUseV3Shell("/v3", "v2"), true);
    assert.equal(shouldUseV3Shell("/ar/v3", "v2"), true);
    assert.equal(shouldUseV3Shell("/v3/", "v2"), true);
    assert.equal(shouldUseV3Shell("/about", "v2"), false);
    assert.equal(shouldUseV3Shell("/ar/courses", "v2"), false);

    // Active v3: both / (and /ar) and /v3 use the v3 shell, inner pages keep global shell
    assert.equal(shouldUseV3Shell("/", "v3"), true);
    assert.equal(shouldUseV3Shell("/ar", "v3"), true);
    assert.equal(shouldUseV3Shell("/en", "v3"), true);
    assert.equal(shouldUseV3Shell("/v3", "v3"), true);
    assert.equal(shouldUseV3Shell("/ar/v3", "v3"), true);
    assert.equal(shouldUseV3Shell("/about", "v3"), false);
    assert.equal(shouldUseV3Shell("/ar/opportunities", "v3"), false);
  });

  it("computes shouldUseV3Footer for /about and V3 shell routes", () => {
    assert.equal(shouldUseV3Footer("/about", "v2"), true);
    assert.equal(shouldUseV3Footer("/ar/about", "v2"), true);
    assert.equal(shouldUseV3Footer("/en/about", "v2"), true);
    assert.equal(shouldUseV3Footer("/about/", "v2"), true);
    assert.equal(shouldUseV3Footer("/about", "v3"), true);
    assert.equal(shouldUseV3Footer("/v3", "v2"), true);
    assert.equal(shouldUseV3Footer("/", "v2"), false);
    assert.equal(shouldUseV3Footer("/", "v3"), true);
    assert.equal(shouldUseV3Footer("/courses", "v3"), false);
    assert.equal(shouldUseV3Footer("/ar/opportunities", "v2"), false);
  });
});
