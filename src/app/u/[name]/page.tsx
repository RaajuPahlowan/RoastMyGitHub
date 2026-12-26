import Link from "next/link";
import type { Metadata } from "next";
import { getCardData } from "@/lib/card-data";
import { GitHubError } from "@/lib/github";
import { CLASSES, type Trait } from "@/lib/scoring";
import { statAvailable } from "@/lib/svg";
import { CardActions } from "@/components/card-actions";
import { UsernameForm } from "@/components/username-form";
import { Flame } from "@/components/icons";
export const runtime = "nodejs";
export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const { name } = await params;
  return { title: `@${name.slice(0, 39)}'s developer card`, description: "A class, four stats, and a lovingly specific roast of public coding habits.", robots: { index: false, follow: true } };
}
export default async function UserPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  let data;
  try { data = await getCardData(name); }
  catch (error) {
    const known = error instanceof GitHubError;
    return <main id="main" className="error-page"><span className="error-symbol"><Flame width="45" height="52"/></span><div className="eyebrow">{known && error.kind === "missing" ? "404 / DEVELOPER NOT FOUND" : "THE ROAST IS ON PAUSE"}</div><h1>{known && error.kind === "missing" ? "No receipts found." : "Even the oven needs a break."}</h1><p>{known ? error.message : "The card press hit a snag. Please try again shortly."}</p><UsernameForm compact/><Link className="text-link" href="/">← Back to the roast room</Link></main>;
  }
  const role = CLASSES[data.classId];
  const e = data.evidence;
  const stats: [Trait, string, string][] = [
    ["nightOwl", "Night Owl", `${e.nightCommits} of ${e.datedCommits} valid timestamps fall between 00:00 and 04:59.`],
    ["abandonment", "Abandonment", `${e.abandoned} of ${e.repos} repos have no push in over 365 days.`],
    ["chaos", "Chaos", `${e.vagueCommits} of ${e.commits} commit subjects are just “fix”, “update” or “asdf”.`],
    ["documentation", "Documentation", `${e.readmes} of ${e.repos} repos have a README.`],
  ];
  return <main id="main" className="preview-page"><Link href="/" className="text-link back-link">← Back to the roast room</Link><div className="preview-grid"><div className="preview-card-column"><div className="eyebrow muted">PUBLIC RECORD. COLLECTIBLE DAMAGE.</div><img className="result-card" src={`/card/${encodeURIComponent(data.username)}`} width="480" height="680" alt={`@${data.username}: ${role.name}. ${data.roast}`}/><a className="text-link svg-link" href={`/card/${encodeURIComponent(data.username)}`} target="_blank" rel="noreferrer">Open SVG image ↗</a></div><div className="preview-details"><div className="eyebrow"><span className="live-dot"/> YOUR DEVELOPER LORE IS IN</div><h1>The commits<br/>have <span className="serif">spoken.</span></h1><p className="preview-subtitle">@{data.username}, you&apos;ve unlocked</p><h2 className="class-title">{role.name}<span aria-hidden="true"> {role.symbol}</span></h2><blockquote>“{data.roast}”</blockquote><CardActions username={data.username}/><div className="sample-summary"><span>THE RECEIPTS</span><span>{e.repos} repos · {e.commits} commits</span></div><dl className="stat-details">{stats.map(([key, label, detail]) => <div key={key}><dt>{label}<strong>{statAvailable(data, key) ? `${data.scores[key]}/100` : "N/A"}</strong></dt><dd>{statAvailable(data, key) ? detail : "Not enough public activity in this sample yet."}</dd></div>)}</dl>{!e.repos && <p className="empty-note">A fresh character sheet! No public non-fork repos were found in this sample. Build something, then come back after the cache refreshes.</p>}<details className="methodology"><summary>How this card was calculated <span>+</span></summary><div><p>Every score is round(100 × matching items ÷ sampled items). An empty denominator scores 0 internally and appears as N/A. Midnight is included; 05:00 is excluded. Abandonment means strictly over 365 days. Vague subjects match the whole first line, ignoring case and trailing punctuation.</p><p>We checked the 100 most recently pushed public owned repos, skipped forks, and sampled up to 12 originals. Commits are up to 20 authored by this username from each of four nonempty default branches, deduplicated by SHA. This is a sample, not a lifetime score.</p><p>Night Owl uses each timestamp&apos;s own offset when available. {e.utcCommits} of {e.datedCommits} valid timestamps use UTC; GitHub may normalize dates, so these may not reflect local sleeping hours.</p><p>The highest score selects the class; low documentation competes as 100 − Documentation. Tie order: Night Owl, Abandonment, Chaos, Documentation, missing documentation. No repos gets the beginner class. A username hash picks one of four fixed roast templates per class.</p><p>Snapshot: {new Date(data.generatedAt).toUTCString()}. Cached for 24 hours. {data.requests}/18 maximum GitHub requests. README checks use GitHub&apos;s README endpoint.</p></div></details></div></div><div className="try-another"><UsernameForm compact/></div></main>;
}
