import { GitHubError } from "./errors";
export function normalizeUsername(value: string): string {
  const name = value.trim().replace(/^@/, "");
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name) || name.includes("--")) {
    throw new GitHubError("invalid", 400, "Try a GitHub username with 1–39 letters, numbers or single hyphens.");
  }
  return name.toLowerCase();
}
