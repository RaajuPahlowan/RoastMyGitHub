import { analyze } from "./scoring";
import type { CardData } from "./github";
// An explicitly illustrative card for the landing page, never fetched or presented as real account data.
export const demoCard: CardData = {
  ...analyze("your-username", [
    { name: "one", pushedAt: "2026-01-01T00:00:00Z", hasReadme: true },
    { name: "two", pushedAt: "2026-01-01T00:00:00Z", hasReadme: true },
    { name: "three", pushedAt: "2026-01-01T00:00:00Z", hasReadme: false },
    { name: "four", pushedAt: "2024-01-01T00:00:00Z", hasReadme: false },
  ], Array.from({ length: 20 }, (_, i) => ({ sha: String(i), date: `2026-01-01T${i < 17 ? "02" : "14"}:00:00+06:00`, message: i < 8 ? "fix" : "add a useful feature" })), new Date("2026-06-01T00:00:00Z")),
  username: "your-username", displayName: "Your username", publicRepos: 4, listedRepos: 4, generatedAt: "2026-06-01T00:00:00Z", requests: 0,
};
