export const TRAITS = ["nightOwl", "abandonment", "chaos", "documentation"] as const;
export type Trait = (typeof TRAITS)[number];
export type Scores = Record<Trait, number>;
export type ClassId = "night" | "graveyard" | "chaos" | "scribe" | "mystery" | "newbie";
export const CLASSES: Record<ClassId, { name: string; symbol: string; color: string }> = {
  night: { name: "Midnight Bug Summoner", symbol: "☾", color: "#baa1ff" },
  graveyard: { name: "Repo Graveyard Keeper", symbol: "†", color: "#a8ce91" },
  chaos: { name: "Chaos Commit Mage", symbol: "✳", color: "#ff967d" },
  scribe: { name: "README Archmage", symbol: "✧", color: "#e8cd7c" },
  mystery: { name: "Undocumented Wanderer", symbol: "?", color: "#88c9df" },
  newbie: { name: "Level One Adventurer", symbol: "+", color: "#b6b6ca" },
};
export interface RepoSample { name: string; pushedAt: string | null; hasReadme: boolean }
export interface CommitSample { sha: string; date: string; message: string }
export interface Evidence {
  repos: number; abandoned: number; readmes: number; commits: number;
  datedCommits: number; nightCommits: number; vagueCommits: number; utcCommits: number;
}
export interface Analysis { scores: Scores; evidence: Evidence; classId: ClassId; roast: string }
export const percent = (part: number, total: number) => total ? Math.round(part / total * 100) : 0;

// Match the entire trimmed subject, ignoring case and trailing punctuation.
// "fix authentication" is descriptive and does not match.
export function isVague(message: string): boolean {
  return /^(fix|update|asdf)[.!?…]*$/i.test(message.split(/\r?\n/)[0].trim());
}

export function commitHour(date: string): { hour: number; utc: boolean } | null {
  if (!Number.isFinite(Date.parse(date))) return null;
  const match = date.match(/T(\d{2}):\d{2}:\d{2}(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})$/i);
  if (!match || Number(match[1]) > 23) return null;
  // The timestamp's written hour preserves its own offset. Never use the server's timezone.
  return { hour: Number(match[1]), utc: match[2].toUpperCase() === "Z" || /^[+-]00:?00$/.test(match[2]) };
}

export function chooseClass(scores: Scores, repos: number, datedCommits: number, commits = datedCommits): ClassId {
  if (!repos) return "newbie";
  // Stable tie order: night, abandonment, chaos, documentation, missing documentation.
  const candidates: [ClassId, number][] = [
    ...(datedCommits ? [["night", scores.nightOwl] as [ClassId, number]] : []),
    ["graveyard", scores.abandonment],
    ...(commits ? [["chaos", scores.chaos] as [ClassId, number]] : []),
    ["scribe", scores.documentation], ["mystery", 100 - scores.documentation],
  ];
  return candidates.reduce((best, next) => next[1] > best[1] ? next : best)[0];
}

export function stableIndex(username: string): number {
  let hash = 0;
  for (const char of username.toLowerCase()) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return hash % 4;
}

// Four hand-written templates per class. Only observed coding habits are targets.
const TEMPLATES: Record<ClassId, ((s: Scores, e: Evidence) => string)[]> = {
  night: [
    s => `${s.nightOwl}% night commits. Apparently the bugs only accept appointments after midnight.`,
    s => `${s.nightOwl}% of commits arrive at night. This codebase runs on moonlight and questionable scheduling.`,
    (s, e) => `${e.nightCommits} late-night commits in the sample. That's ${s.nightOwl}% fewer reasons for the bugs to sleep.`,
    s => `With ${s.nightOwl}% night commits, this repository has officially become a nocturnal habitat.`,
  ],
  graveyard: [
    s => `${s.abandonment}% of sampled repos haven't been pushed in a year. The TODOs are becoming historical artifacts.`,
    (s, e) => `${e.abandoned} resting repos. At ${s.abandonment}% abandonment, even the branches have grown roots.`,
    s => `${s.abandonment}% of repos are on an extended vacation. "I'll finish this weekend" is doing a lot of work.`,
    s => `${s.abandonment}% dormant repos. This isn't a backlog; it's a software preservation program.`,
  ],
  chaos: [
    s => `${s.chaos}% vague commits. "fix" is carrying this codebase's entire oral history.`,
    (s, e) => `${e.vagueCommits} mystery messages out of ${e.commits}. At ${s.chaos}% chaos, git blame needs a detective.`,
    s => `${s.chaos}% vague commit messages. The changelog has entered its abstract poetry era.`,
    s => `${s.chaos}% of commits skip the explanation. Future debugging comes with a complimentary escape room.`,
  ],
  scribe: [
    s => `${s.documentation}% README coverage. Even the side projects come with an instruction manual.`,
    (s, e) => `${e.readmes} READMEs across ${e.repos} repos. At ${s.documentation}% coverage, the documentation has documentation.`,
    s => `${s.documentation}% of repos have a README. The setup instructions are getting more attention than the bugs.`,
    s => `${s.documentation}% README coverage. Somewhere, an undocumented function is feeling very out of place.`,
  ],
  mystery: [
    s => `${s.documentation}% README coverage. Installation instructions are apparently an unlockable achievement.`,
    (s, e) => `${e.readmes} READMEs for ${e.repos} repos. The other ${100 - s.documentation}% rely on interpretive debugging.`,
    s => `${s.documentation}% documentation coverage. "Just read the source" is working overtime as a user guide.`,
    s => `${100 - s.documentation}% of repos have no README. Each clone comes with a complimentary treasure hunt.`,
  ],
  newbie: [
    (_s, e) => `${e.repos} original repos in the sample. The bugs haven't found their new home yet.`,
    (_s, e) => `${e.commits} sampled commits. A beautifully empty backlog, while supplies last.`,
    (_s, e) => `${e.repos} original repos so far. Even the TODO list is still in its tutorial level.`,
    (_s, e) => `${e.commits} commits to roast. The future spaghetti is still safely in the box.`,
  ],
};

export function analyze(username: string, repos: RepoSample[], commits: CommitSample[], now = new Date()): Analysis {
  const unique = [...new Map(commits.map(c => [c.sha, c])).values()];
  const hours = unique.map(c => commitHour(c.date)).filter(h => h !== null);
  const e: Evidence = {
    repos: repos.length,
    abandoned: repos.filter(r => r.pushedAt && Number.isFinite(Date.parse(r.pushedAt)) && now.getTime() - Date.parse(r.pushedAt) > 365 * 86400000).length,
    readmes: repos.filter(r => r.hasReadme).length, commits: unique.length,
    datedCommits: hours.length, nightCommits: hours.filter(h => h.hour < 5).length,
    vagueCommits: unique.filter(c => isVague(c.message)).length,
    utcCommits: hours.filter(h => h.utc).length,
  };
  const scores: Scores = {
    nightOwl: percent(e.nightCommits, e.datedCommits), abandonment: percent(e.abandoned, e.repos),
    chaos: percent(e.vagueCommits, e.commits), documentation: percent(e.readmes, e.repos),
  };
  const classId = chooseClass(scores, e.repos, e.datedCommits, e.commits);
  return { scores, evidence: e, classId, roast: TEMPLATES[classId][stableIndex(username)](scores, e) };
}
