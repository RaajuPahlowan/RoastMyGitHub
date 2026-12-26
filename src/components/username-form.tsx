"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { normalizeUsername } from "@/lib/username";
import { Arrow, Github } from "./icons";
export function UsernameForm({ compact = false, initialError = "", initialName = "" }: { compact?: boolean; initialError?: string; initialName?: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState(initialError);
  const [pending, setPending] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const normalized = normalizeUsername(name);
      setError(""); setPending(true);
      router.push(`/u/${encodeURIComponent(normalized)}`);
    } catch (error) { setError(error instanceof Error ? error.message : "Check that username and try again."); }
  }
  return <form action="/" method="get" onSubmit={submit} className={`username-form ${compact ? "compact" : ""}`} aria-label="Create a GitHub roast card">
    <label htmlFor={compact ? "another-username" : "username"}>{compact ? "Roast another repository adventurer" : "YOUR GITHUB USERNAME"}</label>
    <div className="input-row"><div className="username-input"><Github/><input id={compact ? "another-username" : "username"} name="username" type="text" placeholder="your-github-username" value={name} onChange={e => { setName(e.target.value); setPending(false); }} maxLength={200} autoCapitalize="none" autoCorrect="off" spellCheck={false} required aria-invalid={!!error} aria-describedby={error ? "username-error" : undefined}/></div><button className="button primary" disabled={pending} type="submit">{pending ? "Firing up…" : "Roast me"}<Arrow/></button></div>
    {error && <p className="form-error" role="alert" id="username-error">{error}</p>}
    {!compact && <p className="form-hint"><span className="tiny-check">✓</span> No sign-in. No private data. Just your code&apos;s public record.</p>}
  </form>;
}
