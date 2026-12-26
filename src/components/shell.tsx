import Link from "next/link";
import { Flame, Github } from "./icons";
export function Header() {
  return <header className="site-header"><Link className="brand" href="/" aria-label="Roast My GitHub home"><Flame width="25" height="29"/><span>roast<span className="brand-light">my</span>github<span className="brand-dot">.</span></span></Link><a className="header-note" href="https://docs.github.com/en/rest" target="_blank" rel="noreferrer"><Github width="15" height="15"/> Public repos. Personal damage.<span className="external-arrow">↗</span></a></header>;
}
export function Footer() {
  return <footer className="site-footer"><span>A little roast. A lot of love for building.</span><span>Made with public data &amp; questionable humor. <Flame width="13" height="16"/></span></footer>;
}
