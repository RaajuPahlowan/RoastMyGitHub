import { getCardData } from "@/lib/card-data";
import { GitHubError } from "@/lib/github";
import { renderCard, renderErrorCard } from "@/lib/svg";
export const runtime = "nodejs";
const headers = {
  "Content-Type": "image/svg+xml; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
};
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  try {
    const { name } = await params;
    const data = await getCardData(name);
    return new Response(renderCard(data, process.env.CARD_CREATOR || "YOUR_USERNAME"), {
      headers: { ...headers, "Cache-Control": "public, max-age=86400, s-maxage=86400" },
    });
  } catch (error) {
    const known = error instanceof GitHubError;
    return new Response(renderErrorCard(known ? error.message : "The card press hit a snag. Please try again shortly."), {
      status: known ? error.status : 503,
      headers: { ...headers, "Cache-Control": "no-store", ...(known && error.retryAfter ? { "Retry-After": String(Math.ceil(error.retryAfter)) } : {}) },
    });
  }
}
