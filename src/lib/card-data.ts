import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { fetchCardData, normalizeUsername } from "./github";

const cached = unstable_cache(
  (name: string) => fetchCardData(name, { token: process.env.GITHUB_TOKEN ?? "" }),
  ["github-card-v1"], { revalidate: 86400, tags: ["github-cards"] },
);
// Case aliases share a persistent cache entry; errors are never stored as successful cards.
export const getCardData = cache((name: string) => cached(normalizeUsername(name)));
