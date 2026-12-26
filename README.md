<div align="center">

# 🔥 Roast My GitHub

**Your commits. Your consequences.**

Turn a GitHub username into a developer trading card—with a class, four stats, and a roast backed by public activity.

**Next.js 16 · React 19 · TypeScript · GitHub REST API**

[Run locally](#run-locally) · [How it works](#how-it-works) · [Embed your card](#add-your-card-to-a-readme) · [Deploy](#deploy-to-vercel)

Built by [Raaju Pahlowan](https://github.com/RaajuPahlowan). Enjoy the project? [Give it a star](https://github.com/RaajuPahlowan/RoastMyGitHub) or [follow along on GitHub](https://github.com/RaajuPahlowan) for more things I build.

</div>

---

## What is this?

Your commit history has a personality. This app turns it into something you can put in your README.

Enter a public GitHub username, get a standalone SVG trading card, inspect the numbers behind the roast, and share the result. The jokes target coding habits—late commits, dormant repos, mysterious commit messages—not your ability as a developer.

- **A class for your habits.** Are you a Midnight Bug Summoner or a README Archmage?
- **Four explainable stats.** Every score comes with sample counts and a published formula.
- **Made for sharing.** Copy ready-to-paste Markdown or share your preview link.
- **Simple to self-host.** No database, visitor sign-in, LLM, analytics, or paid service required. The server needs a GitHub token to generate real cards.
- **Hand-written humor.** Roasts come from 24 fixed templates, selected deterministically from your username and class.

## Run locally

### 1. Get the project

You need **Git**, **Node.js 20.9+** (Node.js 24 recommended), and **npm**.

```sh
git clone https://github.com/RaajuPahlowan/RoastMyGitHub.git
cd RoastMyGitHub
npm ci
```

### 2. Configure your environment

Copy the example file:

```sh
cp .env.example .env.local
```

On Windows Command Prompt, use `copy .env.example .env.local` instead.

Open `.env.local` in your editor and set:

```dotenv
GITHUB_TOKEN=your_github_token_here
CARD_CREATOR=your_github_username
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Required for real cards. Used only on the server to read public GitHub data. |
| `CARD_CREATOR` | Your handle, without `@`. Printed as `made by @your_github_username` on cards. Defaults to the literal `YOUR_USERNAME` if omitted. |
| `NEXT_PUBLIC_SITE_URL` | Full site origin for social metadata. Use `http://localhost:3000` locally and your HTTPS origin in production. |

**Get a GitHub token:** open [GitHub’s personal access token settings](https://github.com/settings/personal-access-tokens/new), create a token with access to public resources, and paste it into `GITHUB_TOKEN`. No write permissions or private repository access are needed. A classic token with no scopes can also read public data.

Keep the token in `.env.local`, which is ignored by Git. Never commit it or rename the variable to start with `NEXT_PUBLIC_`.

### 3. Start the app

```sh
npm run dev
```

Open **[localhost:3000](http://localhost:3000)**. Enter a GitHub username and submit the form. Your card will appear on `/u/username`.

The landing page has an **illustrative example** that works without a token. Real cards require a valid token and internet access to GitHub. Restart the dev server after changing `.env.local`.

### 4. Try the full flow

1. Enter your username on the home page.
2. View your class, roast, and four stats on the preview page.
3. Expand **How this card was calculated** to inspect the sample and scoring details.
4. Click **Copy to README** to copy your card’s Markdown.
5. Click **Share card** to use native sharing, or copy the preview link when native sharing is unavailable.
6. Use **Open SVG image** to open the standalone card.

| Route | What you get | Local example |
| --- | --- | --- |
| `/` | Username form and illustrative card | [Home](http://localhost:3000) |
| `/u/[name]` | Card preview, stats, methodology, and sharing | [octocat preview](http://localhost:3000/u/octocat) |
| `/card/[name]` | Standalone SVG image for embedding | [octocat SVG](http://localhost:3000/card/octocat) |

## Add your card to a README

Once your app is deployed, open your card **on the deployed site**, click **Copy to README**, and paste the result into a repository README or your GitHub profile README.

The copied Markdown follows this format:

```markdown
[![YOUR_USERNAME's Roast My GitHub card](https://YOUR_DEPLOYED_DOMAIN/card/YOUR_USERNAME)](https://YOUR_DEPLOYED_DOMAIN/u/YOUR_USERNAME)
```

Replace `YOUR_DEPLOYED_DOMAIN` with your deployment’s domain and both instances of `YOUR_USERNAME` with the account you want to roast. Clicking the card opens the full preview and its scoring details.

> Links copied from localhost work only on your machine. Use a publicly reachable deployment for GitHub README cards. The copy button uses your browser’s current origin; `NEXT_PUBLIC_SITE_URL` controls metadata.

For a **GitHub profile README**, edit the `README.md` in the public repository named exactly after your GitHub username.

## How it works

```text
GitHub username
      ↓
Server samples public repos, README presence, and authored commits
      ↓
Scoring selects four stats + a class + a hand-written roast
      ↓
Shared card data is cached for 24 hours
      ↓
Preview page + standalone SVG → share link or README embed
```

### The four stats

Every score is `round(100 × matching items / sampled items)`. If a stat has no usable sample, it displays **N/A** rather than a measured zero.

| Stat | What it measures |
| --- | --- |
| 🌙 Night Owl | Percentage of valid sampled commit timestamps between 00:00 inclusive and 05:00 exclusive. |
| 🪦 Abandonment | Percentage of sampled repos whose last push was strictly more than 365 days before the snapshot. |
| 🌀 Chaos | Percentage of sampled commit subjects that are just `fix`, `update`, or `asdf`, ignoring case and trailing `. ! ? …`. |
| 📖 Documentation | Percentage of sampled repos with a README found by GitHub’s README endpoint. |

Night Owl uses the timestamp’s recorded offset. GitHub often returns UTC, so it cannot reliably reveal your local sleeping hours. UTC counts are disclosed in the preview and on the card.

### Find your class

| Class | Competing score |
| --- | --- |
| Midnight Bug Summoner | Night Owl |
| Repo Graveyard Keeper | Abandonment |
| Chaos Commit Mage | Chaos |
| README Archmage | Documentation |
| Undocumented Wanderer | `100 − Documentation` |
| Level One Adventurer | Fallback when no public non-fork repos are sampled. |

The highest eligible score wins; ties follow the first five rows in order. Night Owl needs valid commit timestamps, and Chaos needs commits. A username hash picks one of four templates per class. The template choice stays stable within a class; the class and numbers can change as public activity changes.

### Sampling and caching

An uncached card makes **at most 18 GitHub REST requests**:

1. Fetch the public profile.
2. List up to 100 public owned repos, sorted by most recent push.
3. Exclude forks and private entries, then check README presence for up to 12 remaining repos.
4. Fetch up to 20 commits authored by the username from each of four sampled nonempty repos, on their default branches.

Commits are deduplicated by SHA, for a maximum of **80 commits**. There is no pagination or automatic retry. These numbers describe a bounded sample, not an account’s lifetime history. Empty git repositories contribute no commits; unexpected upstream failures stop the card rather than silently lowering scores.

Successful data is cached for **24 hours** by normalized lowercase username, shared between preview and SVG routes. Successful SVGs also carry 24-hour browser/CDN cache headers. Next.js may serve a stale snapshot while revalidating after expiry. GitHub’s image proxy can cache README images independently.

Errors are not cached as successful cards. Simultaneous cold requests can each consume the request budget; this is not a global quota limiter. For a busy public deployment, configure hosting rate limits, such as Vercel Firewall rules, to protect the shared GitHub token quota.

See **[Scoring and sampling](docs/SCORING.md)** for the full formulas, edge cases, and reproducibility rules.

## Deploy to Vercel

1. Push your copy of the project to GitHub and import the repository into Vercel.
2. Use the **Next.js** framework preset and **Node.js 24.x** runtime.
3. Add `GITHUB_TOKEN` as a sensitive server environment variable and set `CARD_CREATOR` to your handle. Configure each environment you plan to use, including previews if needed.
4. Set `NEXT_PUBLIC_SITE_URL` to your full production origin, such as `https://your-project.vercel.app`.
5. Deploy. The build command is `npm run build`; no custom adapter or `vercel.json` is required.
6. Open `/u/your-username` and `/card/your-username` on the deployed site. Test copy and share, then embed your card in your README.

If you set the production URL after your first deployment, update the variable and redeploy. Redeploy after changing build-time environment values.

For another Node.js host, run `npm ci`, `npm run build`, then `npm start` with the same environment variables. The production server uses port 3000 by default.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exact dependencies from the lockfile. |
| `npm run dev` | Start the development server using webpack. |
| `npm test` | Run offline tests with mocked GitHub responses. No token required. |
| `npm run typecheck` | Check TypeScript without emitting files. |
| `npm run build` | Create a production build using webpack. |
| `npm start` | Serve the production build; run `npm run build` first. |

Before submitting a change:

```sh
npm test
npm run typecheck
npm run build
```

The build needs no GitHub token or GitHub access; real cards render on demand. Tests cover sampling limits, scoring, class selection, deterministic roasts, API failures, and SVG escaping and wrapping.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| “The roast oven isn’t connected yet” | Add `GITHUB_TOKEN` to `.env.local` or your host’s environment settings, then restart or redeploy. |
| “The roast oven needs a tune-up” | The token may be invalid, revoked, or expired. Replace it and restart or redeploy. |
| GitHub’s request budget needs a breather | Wait before retrying. On your deployment, inspect the token’s remaining quota and any secondary limits. |
| Username not found | Check the spelling and confirm the account exists on GitHub. |
| GitHub is temporarily unavailable | Retry later and check that your server can reach `api.github.com`. |
| Stats show N/A or Level One Adventurer | The sample may lack usable commits or public non-fork repos. This can be expected for new or fork-only accounts. |
| Stats have not changed | Allow for the 24-hour cache, revalidation, and GitHub image proxy caching. After scoring changes, clear the Vercel Data Cache or local `.next/cache` while the server is stopped. |
| Copy or share does not work | Use HTTPS or localhost. If browser access fails, the app shows selectable text to copy manually. |
| Card says `made by @YOUR_USERNAME` | Set `CARD_CREATOR` to your handle without `@`, then restart or redeploy. Cached SVGs can take time to refresh. |

## Project structure

```text
src/
├── app/
│   ├── page.tsx              # Landing page and illustrative card
│   ├── u/[name]/            # Preview, stats, and loading state
│   └── card/[name]/route.ts  # SVG image endpoint
├── components/              # Forms, copy/share buttons, icons, and shell
└── lib/
    ├── github.ts            # Bounded public GitHub REST sampling
    ├── scoring.ts           # Scores, classes, and 24 roast templates
    ├── card-data.ts         # Server-only persistent data cache
    └── svg.ts               # Standalone card and error SVG renderer
docs/SCORING.md               # Detailed methodology
tests/                       # Offline API, scoring, and SVG tests
.env.example                 # Environment variable template
```

The SVG uses no external fonts, avatars, or scripts. Text is XML-escaped, and error images return appropriate HTTP statuses with `Cache-Control: no-store`. The interface includes keyboard focus indicators, accessible labels, reduced-motion support, and copy/share status messages.

## Contributing

Found a bug or have a better roast? [Open an issue](https://github.com/RaajuPahlowan/RoastMyGitHub/issues) or submit a pull request.

Fork the repo, create a branch, make your change, and run the checks above. For scoring changes, update [the methodology](docs/SCORING.md) and relevant tests. Keep jokes focused on coding habits and explain behavior changes in your pull request.

---

**Built by [Raaju Pahlowan](https://github.com/RaajuPahlowan).** If this earned a place in your README, a [star on the repo](https://github.com/RaajuPahlowan/RoastMyGitHub) helps other developers discover it. [Follow me on GitHub](https://github.com/RaajuPahlowan) to keep up with what I build next.
