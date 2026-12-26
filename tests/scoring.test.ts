import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, chooseClass, commitHour, isVague, percent, stableIndex } from "../src/lib/scoring";

test("night hours use original offset, midnight inclusive and 5am exclusive", () => {
  assert.deepEqual(commitHour("2026-01-01T04:59:59-08:00"), { hour: 4, utc: false });
  assert.deepEqual(commitHour("2026-01-01T00:00:00+05:30"), { hour: 0, utc: false });
  assert.deepEqual(commitHour("2026-01-01T23:00:00Z"), { hour: 23, utc: true });
  assert.equal(commitHour("garbage"), null);
  const result = analyze("test", [], ["00", "04", "05", "23"].map(hour => ({ sha: hour, date: `2026-01-01T${hour}:00:00-08:00`, message: "detail" })));
  assert.equal(result.scores.nightOwl, 50);
});
test("vague subjects match whole words, case, punctuation and first line", () => {
  for (const s of ["fix", " UPDATE! ", "asdf\n\nmore", "Fix..."]) assert.equal(isVague(s), true);
  for (const s of ["fix auth", "updated", "prefix", "fix: login", ""]) assert.equal(isVague(s), false);
});
test("formulas, exact year boundary, deduplication, invalid dates", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  const result = analyze("test", [
    { name: "old", pushedAt: "2024-12-31T23:59:59Z", hasReadme: true },
    { name: "boundary", pushedAt: "2025-01-01T00:00:00Z", hasReadme: false },
    { name: "empty", pushedAt: null, hasReadme: true },
  ], [
    { sha: "a", date: "2026-01-01T02:00:00Z", message: "fix" },
    { sha: "a", date: "2026-01-01T02:00:00Z", message: "fix" },
    { sha: "b", date: "invalid", message: "add tests" },
  ], now);
  assert.deepEqual(result.scores, { nightOwl: 100, abandonment: 33, chaos: 50, documentation: 67 });
  assert.equal(result.evidence.commits, 2);
  assert.equal(result.evidence.datedCommits, 1);
  assert.equal(result.evidence.utcCommits, 1);
});
test("empty accounts, all five classes, tie order and stable template selection", () => {
  const empty = analyze("new", [], []);
  assert.equal(empty.classId, "newbie");
  assert.deepEqual(Object.values(empty.scores), [0, 0, 0, 0]);
  const s = { nightOwl: 0, abandonment: 0, chaos: 0, documentation: 50 };
  assert.equal(chooseClass({ ...s, nightOwl: 100 }, 1, 1), "night");
  assert.equal(chooseClass({ ...s, abandonment: 100 }, 1, 1), "graveyard");
  assert.equal(chooseClass({ ...s, chaos: 100 }, 1, 1), "chaos");
  assert.equal(chooseClass({ ...s, documentation: 100 }, 1, 1), "scribe");
  assert.equal(chooseClass({ ...s, documentation: 0 }, 1, 0), "mystery");
  assert.equal(chooseClass({ ...s, nightOwl: 100, abandonment: 100 }, 1, 1), "night");
  assert.equal(stableIndex("OctoCat"), stableIndex("octocat"));
  assert.equal(percent(1, 3), 33);
  assert.equal(percent(0, 0), 0);
  assert.equal(analyze("new", [], []).roast, empty.roast);
});
