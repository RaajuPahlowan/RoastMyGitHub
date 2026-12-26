# Roast My GitHub

A GitHub username becomes a collectible developer card: five habit-based classes,
four transparent stats, and a playful roast made from actual public numbers.
Built with Next.js App Router, TypeScript and React. Ready for Vercel. No database,
LLM, sign-in, analytics, or paid service required.

## Run locally

Requires Node.js **20.9+** and npm (Node.js 24 recommended).

```sh
npm ci
cp .env.example .env.local
```

Edit `.env.local`:

```dotenv
GITHUB_TOKEN=your_github_token
CARD_CREATOR=YOUR_USERNAME
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Create a [GitHub personal access token](https://github.com/settings/personal-access-tokens/new)
with access to public resources. No write permissions or private repository access
are needed. A classic token with no scopes can also read public data. Keep the token
server-side: never prefix it with `NEXT_PUBLIC_` or commit `.env.local`.

`CARD_CREATOR` controls the card's `made by @YOUR_USERNAME` attribution. Replace it
with your own handle (without `@`); the literal placeholder is the default.

```sh
npm run dev
```

Open <http://localhost:3000>. Restart the server after changing environment variables.
The landing-page example is explicitly illustrative; it makes no GitHub requests.
Actual usernames require the token. A missing or invalid token gets a friendly message.

## Check each build step

### 1. Data and scoring

```sh
npm test
```

Tests use mocked GitHub responses, not your token. They cover score formulas,
timezone boundaries, invalid dates, commit deduplication, fork/private exclusion,
request limits, empty repositories/accounts, vague subjects, class ties, deterministic
roasts, unknown users, missing tokens, upstream errors and rate limits.

[Full formulas, classes and sampling rules](docs/SCORING.md) live beside the code.
Every score is `round(100 × matching items / sampled items)`. Missing samples score
0 internally and display as **N/A**, rather than suggesting a measured zero.

| Stat | What counts |
| --- | --- |
| Night Owl | Author timestamp hour from 00:00 inclusive to 05:00 exclusive |
| Abandonment | Last push strictly more than 365 days before the snapshot |
| Chaos | Whole commit subject is `fix`, `update` or `asdf`, ignoring case and trailing `. ! ? …` |
| Documentation | GitHub's README endpoint finds a README |

Night Owl uses the timestamp's recorded offset. GitHub commonly returns UTC, which
cannot reveal the original author's timezone. UTC counts are disclosed on the card
and preview. Invalid timestamps are excluded from Night Owl's denominator.

### 2. SVG card

With the dev server running, open <http://localhost:3000/card/octocat> or:

```sh
curl -i http://localhost:3000/card/octocat
```

Expect `Content-Type: image/svg+xml`, `Cache-Control: public, max-age=86400,
s-maxage=86400`, four stats, a class, a roast, and your attribution. The SVG is fully
standalone, with no external fonts, avatars or scripts. Text is XML-escaped. Tests
include markup injection, control characters and long-word wrapping.

Invalid input, unknown accounts and upstream errors return friendly SVGs with
appropriate 400/404/429/503 statuses and `Cache-Control: no-store`. Rate-limit
responses also include `Retry-After`.

### 3. Pages and actions

Visit <http://localhost:3000>, submit a real username, and confirm:

- `/u/[name]` shows the card and the numbers behind each score.
- **Copy to README** copies `[![handle's Roast My GitHub card](ORIGIN/card/handle)](ORIGIN/u/handle)`.
- **Share card** opens native sharing where supported, otherwise copies the preview URL.
- If clipboard access fails, selectable text appears for manual copying.
- The methodology expands to show sample sizes, UTC caveats, cache age and request count.
- A nonexistent user gets a friendly message. An empty/fork-only sample gets Level One Adventurer.
- Try at 375px wide, navigate with the keyboard, and check the loading state.

Clipboard/native sharing generally require HTTPS or localhost. Copied links use
the browser's current origin, so a Vercel deployment produces deployment URLs.
GitHub README image proxies can cache images independently of the app.

```sh
npm run typecheck
npm run build
npm start
```

The production server runs at <http://localhost:3000>. The build needs no token or
GitHub access: real cards render on demand. The UI includes accessible labels,
focus indicators, reduced-motion support and status messages.

## Request budget and caching

An uncached card makes at most **18 GitHub REST requests**:

- One public profile request.
- One page of up to 100 public owned repositories, sorted by most recent push.
- README checks on up to 12 non-fork public repos from that page.
- Up to 20 author-filtered commits from each of four sampled nonempty repos, default branch only.

No pagination or automatic retries. Commits are deduplicated by SHA (at most 80).
Forks are skipped before per-repo work. Private entries are excluded defensively;
only public endpoints are used. An empty git repo contributes no commits. Other
upstream failures stop the card instead of quietly lowering scores.

Successful data is cached by normalized lowercase username for 24 hours using
Next.js's persistent data cache, shared by preview and SVG routes. React deduplicates
same-render loads. Successful SVG responses also carry browser/CDN 24-hour cache
headers. Cold simultaneous requests can each consume a request budget; this is
not a global API quota or abuse limiter. For a heavily used public deployment,
configure Vercel Firewall rate limits to protect the shared GitHub token quota.
Next.js may serve a stale data snapshot while revalidating it after expiry.
Errors are not cached as successful cards. Clear the Vercel Data Cache (or local
`.next/cache`) to force a fresh snapshot after changing scoring rules.

The strongest of Night Owl, Abandonment, Chaos, Documentation, and
`100 − Documentation` selects the five classes. There is a separate no-repos fallback.
A case-insensitive username hash chooses one of four hand-written templates per
class. This choice is stable; the class and filled numbers can change as public
activity changes. There is no random or AI-generated roast. Jokes target coding habits.

## Deploy to Vercel

1. Push this project to your Git provider and import it in Vercel.
2. Use the detected **Next.js** framework preset and Node.js 24.x runtime.
3. Add `GITHUB_TOKEN` as a sensitive server environment variable for the environments
   you want to support. Add `CARD_CREATOR` with your GitHub handle.
4. Set `NEXT_PUBLIC_SITE_URL` to your full production origin, e.g. `https://roast.example.com`.
5. Deploy. Vercel uses `npm run build`; no custom adapter or `vercel.json` is needed.
6. Open a preview and its SVG URL; test both copy and share on the deployed HTTPS site.

Redeploy when changing build-time environment values. Never expose tokens in
client code, public files, screenshots, or a README. Rotate an exposed token.
If GitHub returns a rate limit, the app asks visitors to try later; check the
GitHub token's remaining quota and any secondary limits in your server monitoring.

## Project map

```text
src/lib/github.ts       Bounded public GitHub REST sampling
src/lib/scoring.ts      Pure scoring, classes and 24 roast templates
src/lib/card-data.ts    Server-only persistent data cache
src/lib/svg.ts          Escaped standalone card/error renderer
src/app/page.tsx        Username input and illustrative example
src/app/u/[name]/       Card preview, receipts and loading state
src/app/card/[name]/    SVG route handler
src/components/        Forms, clipboard/share controls and shell
tests/                 Offline data, scoring and SVG tests
```

Implementation follows the [Next.js Route Handler API](https://nextjs.org/docs/app/api-reference/file-conventions/route)
and GitHub's REST endpoints for [commits](https://docs.github.com/en/rest/commits/commits)
and [README contents](https://docs.github.com/en/rest/repos/contents#get-a-repository-readme).
