import { GitHubError } from "./errors";
export function normalizeUsername(value: string): string {
  let name = value.trim();
  if (/^https?:\/\//i.test(name)) {
    try {
      const url = new URL(name);
      if (url.hostname.toLowerCase() === "github.com" && !url.username && !url.password && !url.port) {
        name = url.pathname.replace(/^\//, "").replace(/\/$/, "");
      }
    } catch { /* Invalid URLs are rejected by username validation below. */ }
  }
  name = name.replace(/^@/, "");
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name) || name.includes("--")) {
    throw new GitHubError("invalid", 400, "Try a GitHub username with 1–39 letters, numbers or single hyphens.");
  }
  return name.toLowerCase();
}
