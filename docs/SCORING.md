# Scoring and sampling

All stats are integers from 0 to 100: `round(100 × numerator / denominator)`.
A zero denominator yields 0, displayed as **N/A** when the underlying sample is absent.
Numbers describe a bounded sample, not the account's lifetime history.

| Stat | Numerator | Denominator |
| --- | --- | --- |
| Night Owl | Sampled commits with recorded author hour >= 00:00 and < 05:00 | Sampled commits with valid author timestamps |
| Abandonment | Sampled repos with a valid last push strictly more than 365 × 24 hours ago | All sampled repos |
| Chaos | Sampled commit subjects matching the vague-message rule | All sampled unique commits |
| Documentation | Sampled repos where GitHub's README endpoint returns a README | All sampled repos |

Night Owl reads the hour written in the author timestamp, preserving any original
UTC offset. `Z` and zero offsets are counted as UTC and disclosed in the preview.
GitHub often normalizes dates to UTC: we cannot recover an original offset or infer
a person's local timezone. Missing/invalid dates are excluded from Night Owl only.

Vague subjects: the entire trimmed first line is exactly `fix`, `update`, or `asdf`,
case insensitive, optionally followed by `.`, `!`, `?`, or `…`. `fix auth` does not
count. Bodies do not affect the result. Deduplicate commits by SHA across repos.

## Request budget

1. Public profile: `/users/{username}` (one request).
2. At most 100 public owned repos, sorted by most recent push (one request).
3. Exclude forks and private repos; take the first 12 remaining repos. No pagination.
4. Check `/repos/{owner}/{repo}/readme` for each (at most 12 requests).
5. For the first four sampled repos with nonzero size, request up to 20 commits on
   the default branch, filtered to the username as author (at most four requests).

Maximum **18 requests** and **80 commits** per uncached card; no retries, no private
endpoints, and no fetching avatar images or raw files. An empty git repository
(409) yields no commits. A missing README (404) counts as absent. Other endpoint
failures fail the whole card rather than inventing a score. The token never goes
to the browser. Successful card data is cached for 24 hours by normalized username.

A public repo may become private during sampling; a 404 README is treated as absent
for that snapshot. No private repo returned in a listing is ever inspected.
The first 100 list entries can include forks: fewer than 12 originals may be sampled.
Commits on other branches, other repositories and beyond the bounded sample are
not included. Null push timestamps count in the denominator but not as abandoned.

## Classes and reproducibility

Choose the highest of Night Owl, Abandonment, Chaos, Documentation, and
`100 − Documentation`. Their classes are respectively Midnight Bug Summoner,
Repo Graveyard Keeper, Chaos Commit Mage, README Archmage and Undocumented Wanderer.
Ties use that same order. Night Owl is ineligible without valid commit dates;
Chaos is ineligible without commits. No sampled non-fork repos yields Level One
Adventurer, including new, empty and fork-only accounts.

Each class (including fallback) has four hand-written roast templates in
`src/lib/scoring.ts`. A case-insensitive username hash selects one of the four;
there is no random selection or generative service. The same username always
selects the same template within a class. Its real numbers and class can change
when public activity changes after cache expiry. Jokes target repository habits.
