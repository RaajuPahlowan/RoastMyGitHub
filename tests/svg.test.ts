import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../src/lib/scoring";
import type { CardData } from "../src/lib/github";
import { escapeXml, renderCard, renderErrorCard, wrapText } from "../src/lib/svg";
const data: CardData = { ...analyze("test", [], []), username: "test", displayName: "Test", publicRepos: 0, listedRepos: 0, generatedAt: "2026-01-01T00:00:00Z", requests: 2 };
test("SVG escapes all five XML delimiters and strips illegal controls", () => {
  assert.equal(escapeXml('<>&"\'\u0001'), "&lt;&gt;&amp;&quot;&apos;");
  const svg = renderCard({ ...data, username: '<script>&"', roast: '<image href="evil"/> & danger' }, '<script>');
  assert.ok(!svg.includes("<script>")); assert.ok(!svg.includes('<image href="evil"'));
  assert.ok(svg.includes("&lt;script&gt;")); assert.ok(svg.includes("&amp; danger"));
  assert.ok(!renderErrorCard("<script>alert(1)</script>").includes("<script>"));
});
test("standalone SVG contains scores, attribution and unavailable labels", () => {
  const svg = renderCard(data);
  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svg.includes("made by @YOUR_USERNAME"));
  assert.equal((svg.match(/>N\/A</g) ?? []).length, 4);
  assert.ok(svg.includes("Level One Adventurer"));
  assert.ok(!svg.includes("foreignObject"));
  assert.ok(!svg.includes("NaN"));
});
test("wrapping keeps long words and lines bounded", () => {
  const lines = wrapText("a ".repeat(100) + "b".repeat(100), 46);
  assert.ok(lines.every(line => Array.from(line).length <= 46));
});
