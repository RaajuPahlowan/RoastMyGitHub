"use client";
import { useState } from "react";
export function CardActions({ username }: { username: string }) {
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState("");
  const path = encodeURIComponent(username);
  const urls = () => ({ page: `${window.location.origin}/u/${path}`, image: `${window.location.origin}/card/${path}` });
  async function copy() {
    const { page, image } = urls();
    const markdown = `[![${username}'s Roast My GitHub card](${image})](${page})`;
    try { await navigator.clipboard.writeText(markdown); setManual(""); setStatus("Markdown copied. Your README is ready for the heat."); }
    catch { setManual(markdown); setStatus("Copy the Markdown below to your README."); }
  }
  async function share() {
    const { page } = urls();
    try {
      if (navigator.share) { await navigator.share({ title: `@${username}'s developer card`, text: "My code has a personality. Apparently.", url: page }); setStatus("Card shared."); }
      else { await navigator.clipboard.writeText(page); setStatus("Share link copied."); }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setManual(page); setStatus("Copy this link to share your card.");
    }
  }
  return <div className="card-actions"><div className="action-buttons"><button className="button primary" onClick={copy}><span aria-hidden="true">&lt;/&gt;</span> Copy to README</button><button className="button secondary" onClick={share}>Share card <span aria-hidden="true">↗</span></button></div><p role="status" className="action-status">{status || "Fits right in with your badges and unfinished side projects."}</p>{manual && <textarea className="manual-copy" aria-label="Text to copy" readOnly value={manual} onFocus={e => e.currentTarget.select()}/>}</div>;
}
