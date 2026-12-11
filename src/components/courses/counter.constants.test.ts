import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  STUDENT_COUNT_DISPLAY_THRESHOLD,
  isBelowStudentCountThreshold,
} from "./counter.constants";

describe("student count display threshold", () => {
  it("sets threshold to 500", () => {
    assert.equal(STUDENT_COUNT_DISPLAY_THRESHOLD, 500);
  });

  it("returns true for counts strictly below 500", () => {
    assert.equal(isBelowStudentCountThreshold(0), true);
    assert.equal(isBelowStudentCountThreshold(12), true);
    assert.equal(isBelowStudentCountThreshold(499), true);
  });

  it("returns false for counts at or above 500 and nullish values", () => {
    assert.equal(isBelowStudentCountThreshold(500), false);
    assert.equal(isBelowStudentCountThreshold(501), false);
    assert.equal(isBelowStudentCountThreshold(1200), false);
    assert.equal(isBelowStudentCountThreshold(null), false);
    assert.equal(isBelowStudentCountThreshold(undefined), false);
  });
});
