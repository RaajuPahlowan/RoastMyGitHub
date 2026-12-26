"use client";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main id="main" className="error-page"><div className="eyebrow">THE ROAST IS ON PAUSE</div><h1>The card press hit a snag.</h1><p>Give it another try. Even error messages deserve a second commit.</p><button className="button primary" onClick={reset}>Try again</button></main>;
}
