import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ABOUT_BELIEFS,
  ABOUT_ECOSYSTEM_PILLARS,
  ABOUT_ICON_REGISTRY,
  ABOUT_MEDIA,
  ABOUT_PARTNERS,
  ABOUT_TIMELINE_MILESTONES,
  getAboutCommunityBadgeMetric,
} from "./about-view-model";

describe("about-view-model registry & metric formatting", () => {
  it("defines 3 ordered beliefs with step labels and registered icons", () => {
    assert.equal(ABOUT_BELIEFS.length, 3);
    assert.deepEqual(
      ABOUT_BELIEFS.map((b) => b.indexLabel),
      ["01", "02", "03"],
    );
    for (const belief of ABOUT_BELIEFS) {
      assert.ok(ABOUT_ICON_REGISTRY[belief.icon]);
    }
  });

  it("defines 3 ecosystem pillars with registered icons", () => {
    assert.deepEqual(
      ABOUT_ECOSYSTEM_PILLARS.map((p) => p.key),
      ["discover", "prepare", "achieve"],
    );
    for (const pillar of ABOUT_ECOSYSTEM_PILLARS) {
      assert.ok(ABOUT_ICON_REGISTRY[pillar.icon]);
    }
  });

  it("defines 5 partners and 5 timeline milestones with Today highlighted", () => {
    assert.equal(ABOUT_PARTNERS.length, 5);
    assert.equal(ABOUT_TIMELINE_MILESTONES.length, 5);
    assert.deepEqual(
      ABOUT_TIMELINE_MILESTONES.map((m) => m.tone),
      ["default", "default", "default", "default", "highlight"],
    );
    assert.equal(ABOUT_TIMELINE_MILESTONES[4].key, "today");
  });

  it("references authentic ScholarX photography paths", () => {
    assert.equal(ABOUT_MEDIA.founderPortrait.src, "/about/founder-1.png");
    assert.equal(ABOUT_MEDIA.communityGroup.src, "/about/img-2.png");
  });

  it("formats the canonical community metric from SITE_CONTENT for EN and AR", () => {
    const enMetric = getAboutCommunityBadgeMetric("en");
    const arMetric = getAboutCommunityBadgeMetric("ar");
    assert.equal(enMetric.formattedValue, "13,000+");
    assert.equal(arMetric.formattedValue, "١٣٬٠٠٠+");
  });
});
