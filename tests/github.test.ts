import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchCardData, GitHubError, normalizeUsername } from "../src/lib/github";
const json = (body: unknown, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers });
const repo = (i: number) => ({ name: `r${i}`, full_name: `test/r${i}`, fork: false, private: false, pushed_at: "2026-01-01T00:00:00Z", size: 1 });
test("validates names before sending requests", () => {
  assert.equal(normalizeUsername(" @OctoCat "), "octocat");
  assert.equal(normalizeUsername("https://github.com/RaajuPahlowan/"), "raajupahlowan");
  assert.equal(normalizeUsername("https://github.com/OctoCat?tab=repositories"), "octocat");
  for (const url of ["https://example.com/octocat", "https://github.com/octocat/repo", "https://github.com.evil.test/octocat", "https://octocat@github.com/user"]) {
    assert.throws(() => normalizeUsername(url), GitHubError);
  }
  for (const name of ["../secrets", "a--b", "-test", "a/other", "", "a".repeat(40)]) assert.throws(() => normalizeUsername(name), GitHubError);
});
test("public-only sample, skips forks/private, bounded calls, author filter and token header", async () => {
  const paths: string[] = [];
  const result = await fetchCardData("test", { token: "secret", fetcher: async (url, init) => {
    paths.push(url);
    assert.equal((init?.headers as Record<string, string>).Authorization, "Bearer secret");
    if (url.endsWith("/users/test")) return json({ login: "test", name: "Test", public_repos: 200 });
    if (url.includes("/users/test/repos")) return json([{ ...repo(99), fork: true }, { ...repo(98), private: true }, ...Array.from({ length: 20 }, (_, i) => repo(i))]);
    if (url.endsWith("/readme")) return url.includes("r0/") ? json({}, 404) : json({});
    assert.match(url, /commits\?author=test&per_page=20$/);
    return json([{ sha: "same", commit: { message: "update", author: { date: "2026-01-01T01:00:00Z" } } }]);
  } });
  assert.equal(result.requests, 18); assert.equal(paths.length, 18);
  assert.equal(result.evidence.repos, 12); assert.equal(result.evidence.readmes, 11);
  assert.equal(result.evidence.commits, 1);
  assert.ok(paths.every(p => !p.includes("r99/") && !p.includes("r98/")));
});
test("friendly unknown, missing token, rate limits and upstream failures", async () => {
  await assert.rejects(fetchCardData("test", { token: "" }), (e: GitHubError) => e.kind === "configuration");
  for (const [status, headers, kind] of [
    [404, {}, "missing"], [401, {}, "configuration"], [500, {}, "unavailable"],
    [429, { "retry-after": "120" }, "rate-limit"], [403, { "x-ratelimit-remaining": "0" }, "rate-limit"],
  ] as const) await assert.rejects(fetchCardData("test", { token: "x", fetcher: async () => json({}, status, headers) }), (e: GitHubError) => e.kind === kind);
});
test("empty accounts and empty repositories are valid, missing README is zero", async () => {
  for (const empty of [true, false]) {
    const result = await fetchCardData("test", { token: "x", fetcher: async url => {
      if (url.endsWith("/users/test")) return json({ login: "test", public_repos: empty ? 0 : 1 });
      if (url.includes("/users/test/repos")) return json(empty ? [] : [repo(1)]);
      return json({}, url.endsWith("readme") ? 404 : 409);
    } });
    assert.equal(result.evidence.commits, 0);
    assert.equal(result.scores.documentation, 0);
    assert.equal(result.classId, empty ? "newbie" : "mystery");
  }
});
test("README failures never silently lower documentation", async () => {
  await assert.rejects(fetchCardData("test", { token: "x", fetcher: async url => {
    if (url.endsWith("/users/test")) return json({ login: "test", public_repos: 1 });
    if (url.includes("/users/test/repos")) return json([{ ...repo(1), size: 0 }]);
    return json({}, 500);
  } }), (e: GitHubError) => e.kind === "unavailable");
});
