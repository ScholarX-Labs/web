import assert from "node:assert/strict";
import test from "node:test";
import { sortSearchResults } from "./sort";
import type { SearchResult } from "./types";

const SAMPLE_RESULTS: SearchResult[] = [
  {
    id: "1",
    title: "Rolling Fellowship",
    description: "No fixed deadline",
    match_percentage: 72,
    deadline: "Rolling",
  },
  {
    id: "2",
    title: "Late Deadline Grant",
    description: "Later in year",
    match_percentage: 95,
    deadline: "2026-12-01",
  },
  {
    id: "3",
    title: "Soon Deadline Scholarship",
    description: "Upcoming soon",
    match_percentage: 84,
    deadline: "2026-06-15",
  },
  {
    id: "4",
    title: "Missing Deadline",
    description: "Undefined deadline",
    match_percentage: 90,
  },
];

test("sortSearchResults sorts by match_percentage descending without mutating input", () => {
  const snapshot = SAMPLE_RESULTS.map((r) => r.id);
  const sorted = sortSearchResults(SAMPLE_RESULTS, "match");

  assert.deepEqual(
    sorted.map((r) => r.id),
    ["2", "4", "3", "1"],
  );
  assert.deepEqual(
    SAMPLE_RESULTS.map((r) => r.id),
    snapshot,
  );
});

test("sortSearchResults sorts valid deadlines ascending and puts Rolling/missing last by match", () => {
  const sorted = sortSearchResults(SAMPLE_RESULTS, "deadline");

  assert.deepEqual(
    sorted.map((r) => r.id),
    ["3", "2", "4", "1"],
  );
});
