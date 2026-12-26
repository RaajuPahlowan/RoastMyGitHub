import type { CardData } from "./github";
import { CLASSES, type Trait } from "./scoring";

export function escapeXml(value: string): string {
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
}
export function wrapText(value: string, width = 48): string[] {
  const words = value.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const chunks = Array.from(word).join("").match(new RegExp(`.{1,${width}}`, "gu")) ?? [];
    for (const chunk of chunks) {
      if (Array.from(`${line} ${chunk}`).length > width && line) { lines.push(line); line = ""; }
      line = line ? `${line} ${chunk}` : chunk;
    }
  }
  if (line) lines.push(line);
  return lines;
}
export function statAvailable(data: CardData, trait: Trait): boolean {
  return trait === "nightOwl" ? data.evidence.datedCommits > 0 : trait === "chaos" ? data.evidence.commits > 0 : data.evidence.repos > 0;
}
export function renderCard(data: CardData, creator = "YOUR_USERNAME"): string {
  const role = CLASSES[data.classId];
  const e = escapeXml;
  const traits: [Trait, string][] = [["nightOwl", "NIGHT OWL"], ["abandonment", "ABANDONMENT"], ["chaos", "CHAOS"], ["documentation", "DOCUMENTATION"]];
  const id = String(Array.from(data.username.toLowerCase()).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 10000, 0)).padStart(4, "0");
  const roast = wrapText(data.roast, 46);
  const usernameSize = Math.min(25, Math.floor(422 / ((Array.from(data.username).length + 1) * 0.61)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="680" viewBox="0 0 480 680" role="img" aria-labelledby="title desc">
  <title id="title">${e(data.username)} — ${e(role.name)}</title>
  <desc id="desc">${e(data.roast)} Scores from ${data.evidence.repos} public non-fork repos and ${data.evidence.commits} commits. ${data.evidence.utcCommits} timestamps use UTC.</desc>
  <defs>
    <linearGradient id="art" x2="1" y2="1"><stop stop-color="#27362b"/><stop offset="1" stop-color="#121c17"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="${role.color}" stop-opacity=".22"/><stop offset="1" stop-color="${role.color}" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#a7bea6" stroke-opacity=".08"/></pattern>
  </defs>
  <rect x="1" y="1" width="478" height="678" rx="25" fill="#17231c" stroke="#58664f" stroke-width="2"/>
  <rect x="9" y="9" width="462" height="662" rx="19" fill="none" stroke="#58664f" stroke-opacity=".45"/>
  <g font-family="'Courier New',monospace" fill="#edf0df">
    <text x="28" y="38" font-size="10" letter-spacing="2" fill="#b5c2a7">ROAST MY GITHUB / SERIES 01</text>
    <text x="451" y="38" text-anchor="end" font-size="10" fill="${role.color}">#${id}</text>
    <text x="28" y="78" font-size="${usernameSize}" font-weight="700">@${e(data.username)}</text>
    <text x="28" y="111" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="${role.color}">${e(role.name)}</text>
    <rect x="25" y="134" width="430" height="169" rx="10" fill="url(#art)" stroke="#536347"/>
    <rect x="26" y="135" width="428" height="167" rx="10" fill="url(#grid)"/>
    <ellipse cx="240" cy="215" rx="141" ry="90" fill="url(#glow)"/>
    <g fill="none" stroke="${role.color}">
      <ellipse cx="240" cy="215" rx="125" ry="39" transform="rotate(-20 240 215)" stroke-opacity=".45"/>
      <circle cx="240" cy="215" r="61" stroke-opacity=".35" stroke-dasharray="3 7"/>
      <rect x="195" y="174" width="90" height="77" rx="13" fill="#1b2a20" stroke-width="2" transform="rotate(-7 240 215)"/>
      <path d="m214 204 12 11-12 11m21 0h24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M112 183v12m-6-6h12m242 47v12m-6-6h12" stroke-width="2"/>
      <circle cx="345" cy="177" r="4" fill="${role.color}"/>
    </g>
    <text x="40" y="284" font-size="9" fill="#abb99f" letter-spacing="1">PUBLIC DATA. LEGENDARY HABITS.</text>
    <text x="440" y="284" text-anchor="end" font-size="10" fill="${role.color}">${e(role.symbol)}</text>
    ${traits.map(([key, label], i) => {
      const y = 335 + i * 40;
      const available = statAvailable(data, key);
      return `<text x="29" y="${y}" font-size="11" letter-spacing="1.2" fill="#c2cbb8">${label}</text>
      <text x="450" y="${y}" text-anchor="end" font-size="13" font-weight="700">${available ? `${data.scores[key]} / 100` : "N/A"}</text>
      <rect x="29" y="${y + 9}" width="422" height="5" rx="2.5" fill="#34432f"/>
      <rect x="29" y="${y + 9}" width="${available ? data.scores[key] * 4.22 : 0}" height="5" rx="2.5" fill="${role.color}"/>`;
    }).join("")}
    <rect x="25" y="489" width="430" height="119" rx="10" fill="#e9edd5"/>
    <text x="41" y="512" font-size="9" fill="#586147" letter-spacing="1.5">PASSIVE ABILITY: CONSTRUCTIVE DAMAGE</text>
    <text x="41" y="538" font-family="Arial,sans-serif" font-size="15" fill="#24311e">${roast.slice(0, 3).map((line, i) => `<tspan x="41" dy="${i ? 21 : 0}">${e(line)}${i === 2 && roast.length > 3 ? "…" : ""}</tspan>`).join("")}</text>
    <text x="29" y="632" font-size="9" fill="#b1bda5">${data.evidence.repos} REPOS · ${data.evidence.commits} COMMITS · ${data.evidence.utcCommits} UTC</text>
    <text x="451" y="632" text-anchor="end" font-size="8" fill="#87977d">SAMPLED, NOT A SKILL SCORE</text>
    <text x="240" y="652" text-anchor="middle" font-size="10" fill="#d9e7c2">made by @${e(creator.replace(/^@/, "").slice(0, 39))}</text>
  </g>
</svg>`;
}

export function renderErrorCard(message: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300" role="img" aria-label="Card unavailable"><rect width="480" height="300" rx="24" fill="#17231c"/><g font-family="Arial,sans-serif" fill="#e9edd5"><text x="32" y="60" font-size="24" font-weight="700">The roast is on pause.</text><text x="32" y="108" font-size="16">${wrapText(message, 43).map((line, i) => `<tspan x="32" dy="${i ? 26 : 0}">${escapeXml(line)}</tspan>`).join("")}</text><text x="32" y="266" font-size="13" fill="#b5c2a7">roast my github / try again soon</text></g></svg>`;
}
