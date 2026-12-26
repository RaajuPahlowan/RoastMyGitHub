import { UsernameForm } from "@/components/username-form";
import { demoCard } from "@/lib/demo";
import { renderCard } from "@/lib/svg";
import { Flame } from "@/components/icons";
import { redirect } from "next/navigation";
import { normalizeUsername } from "@/lib/username";
export default async function Home({ searchParams }: { searchParams: Promise<{ username?: string | string[] }> }) {
  const { username } = await searchParams;
  const input = Array.isArray(username) ? username[0] : username;
  let error = "";
  let normalized = "";
  if (input !== undefined) {
    try { normalized = normalizeUsername(input); }
    catch (cause) { error = cause instanceof Error ? cause.message : "Check that username and try again."; }
  }
  if (normalized) redirect(`/u/${encodeURIComponent(normalized)}`);
  const card = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderCard(demoCard, process.env.CARD_CREATOR || "YOUR_USERNAME"))}`;
  return <main id="main">
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> YOUR COMMITS. YOUR CONSEQUENCES.</div><h1>Your code has<br/>a <span className="serif">personality.</span><br/>Let&apos;s roast it<span className="orange">.</span></h1><p className="hero-description">Turn your GitHub habits into a trading card.<br className="desktop-break"/> A class, four stats, and a roast that hits a little<br className="desktop-break"/> too close to your last commit.</p><UsernameForm initialError={error} initialName={input ?? ""}/><div className="hero-fineprint"><span>100% public data</span><span>0% AI-generated insults</span><span>∞ emotional support</span></div></div>
    <div className="hero-art"><div className="orbit-label">YOUR NEXT README FLEX <span>↘</span></div><div className="card-aura"/><div className="card-back"/><div className="demo-card"><img src={card} width="480" height="680" alt="Illustrative trading card: Midnight Bug Summoner with 85 Night Owl, 25 Abandonment, 40 Chaos and 50 Documentation"/></div><span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✧</span><div className="sample-label"><span className="live-dot"/> ILLUSTRATIVE CARD · YOUR STATS WILL VARY</div></div></section>
    <section className="how-section" aria-labelledby="how-title"><div className="section-intro"><span className="eyebrow muted">FROM USERNAME TO CHARACTER ARC</span><h2 id="how-title">A character sheet for your commit history.</h2><p>You bring the repos. We bring the receipts.</p></div><div className="feature-grid"><article><span className="feature-number">01 / INSPECT</span><div className="feature-icon">⌘</div><h3>We read the public record.</h3><p>Recent commits, original repos, and READMEs. Your private code stays your business.</p></article><article><span className="feature-number">02 / CLASSIFY</span><div className="feature-icon">✧</div><h3>Your habits become your class.</h3><p>Midnight bug summoner? Repo graveyard keeper? The numbers decide your destiny.</p></article><article><span className="feature-number">03 / ACCEPT YOUR FATE</span><div className="feature-icon"><Flame width="29" height="32"/></div><h3>Wear your roast with pride.</h3><p>Share your card or drop it in your README. Consider it a very specific conversation starter.</p></article></div></section>
    <section className="principles"><span className="principle-icon">♡</span><div><h3>Roasting the habits. Loving the craft.</h3><p>No talent scores. No personal digs. Just a playful look at how you build.</p></div><span className="small-tag">BUILT FOR BUILDERS</span></section>
  </main>;
}
