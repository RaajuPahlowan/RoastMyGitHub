import Link from "next/link";
export default function NotFound() {
  return <main id="main" className="error-page"><div className="eyebrow">404 / UNKNOWN TERRITORY</div><h1>This branch goes nowhere.</h1><p>Head back and turn a GitHub username into a developer card.</p><Link className="button primary" href="/">Back to the roast room →</Link></main>;
}
