import { analyze, type Analysis, type CommitSample, type RepoSample } from "./scoring";

export const LIMITS = { reposListed: 100, reposSampled: 12, commitRepos: 4, commitsPerRepo: 20, maxRequests: 18 } as const;
import { GitHubError } from "./errors";
import { normalizeUsername } from "./username";
export { GitHubError } from "./errors";
export { normalizeUsername } from "./username";
interface Profile { login: string; name: string | null; public_repos: number }
interface Repo { name: string; full_name: string; fork: boolean; private: boolean; pushed_at: string | null; size: number }
interface Commit { sha: string; commit: { message: string; author: { date: string } | null } }
export interface CardData extends Analysis {
  username: string; displayName: string; publicRepos: number; listedRepos: number;
  generatedAt: string; requests: number;
}
type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;

// Purely server-side caller: the server-only boundary lives in card-data.ts.
// Public user/repository endpoints only; never /user or authenticated repository listings.
export async function fetchCardData(input: string, options: { token: string; fetcher?: Fetcher; now?: Date } ): Promise<CardData> {
  const username = normalizeUsername(input);
  if (!options.token) throw new GitHubError("configuration", 503, "The roast oven isn't connected yet. The site owner needs to add a GitHub token.");
  const fetcher = options.fetcher ?? fetch;
  let requests = 0;
  async function get<T>(path: string, absent: number[] = []): Promise<T | null> {
    if (++requests > LIMITS.maxRequests) throw new Error("GitHub request budget exceeded");
    let response: Response;
    try {
      response = await fetcher(`https://api.github.com${path}`, {
        headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${options.token}`, "X-GitHub-Api-Version": "2022-11-28" },
        cache: "no-store", signal: AbortSignal.timeout(10000),
      });
    } catch { throw new GitHubError("unavailable", 503, "GitHub took a coffee break. Please try again shortly."); }
    if (response.status === 429 || response.status === 403 && (response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after"))) {
      const reset = Number(response.headers.get("x-ratelimit-reset"));
      const delay = Number(response.headers.get("retry-after")) || Math.max(60, reset - Math.floor(Date.now() / 1000));
      throw new GitHubError("rate-limit", 429, "GitHub's request budget needs a breather. Your code is safe from roasting for now. Please try again later.", Number.isFinite(delay) ? delay : 60);
    }
    if (absent.includes(response.status)) return null;
    if (response.status === 401) throw new GitHubError("configuration", 503, "The roast oven needs a tune-up. The site owner should check the GitHub token.");
    if (!response.ok) throw new GitHubError("unavailable", 503, "GitHub couldn't serve this card right now. Please try again shortly.");
    try { return await response.json() as T; }
    catch { throw new GitHubError("unavailable", 503, "GitHub sent an unreadable response. Please try again shortly."); }
  }
  const profile = await get<Profile>(`/users/${username}`, [404]);
  if (!profile) throw new GitHubError("missing", 404, "That username hasn't spawned on GitHub. Check the spelling and try again.");
  const listed = await get<Repo[]>(`/users/${username}/repos?type=owner&sort=pushed&direction=desc&per_page=${LIMITS.reposListed}`) ?? [];
  const repos = listed.filter(r => !r.fork && !r.private).slice(0, LIMITS.reposSampled);
  const commitRepos = repos.filter(r => r.size > 0).slice(0, LIMITS.commitRepos);
  const [repoSamples, batches] = await Promise.all([
    Promise.all(repos.map(async (repo): Promise<RepoSample> => ({
      name: repo.name, pushedAt: repo.pushed_at,
      hasReadme: (await get(`/repos/${repo.full_name.split("/").map(encodeURIComponent).join("/")}/readme`, [404])) !== null,
    }))),
    Promise.all(commitRepos.map(async repo => {
      const commits = await get<Commit[]>(`/repos/${repo.full_name.split("/").map(encodeURIComponent).join("/")}/commits?author=${username}&per_page=${LIMITS.commitsPerRepo}`, [409]);
      return (commits ?? []).map((c): CommitSample => ({ sha: c.sha, message: c.commit.message, date: c.commit.author?.date ?? "" }));
    })),
  ]);
  const now = options.now ?? new Date();
  return { ...analyze(username, repoSamples, batches.flat(), now), username: profile.login, displayName: profile.name || profile.login,
    publicRepos: profile.public_repos, listedRepos: listed.length, generatedAt: now.toISOString(), requests };
}
