import { slugify } from "@/lib/slug";
import type { PublicSignal } from "@/lib/types";

const USER_AGENT =
  "Uvid/0.1 (employer signal synthesis; educational project)";

interface WikiSearchItem {
  title: string;
  description?: string;
  excerpt?: string;
}

interface WikiSummary {
  title: string;
  extract?: string;
  description?: string;
  content_urls?: { desktop?: { page?: string } };
}

export async function searchWikipedia(
  query: string,
  lang = "en",
): Promise<WikiSearchItem[]> {
  const url = new URL(`https://${lang}.wikipedia.org/w/rest.php/v1/search/title`);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "5");

  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return [];
  const data = (await response.json()) as { pages?: WikiSearchItem[] };
  return data.pages ?? [];
}

export async function fetchWikipediaSummary(
  title: string,
  lang = "en",
): Promise<PublicSignal | null> {
  const encoded = encodeURIComponent(title.replace(/ /g, "_"));
  const rest = await fetch(
    `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encoded}`,
    {
      headers: { Accept: "application/json", "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(5000),
    },
  );

  let snippet = "";
  let canonicalTitle = title;
  let url: string | undefined;

  if (rest.ok) {
    const data = (await rest.json()) as WikiSummary;
    canonicalTitle = data.title || title;
    snippet = data.extract?.trim() ?? "";
    url = data.content_urls?.desktop?.page;
  }

  if (snippet.length < 400) {
    const longer = await fetchWikipediaExtract(canonicalTitle, lang);
    if (longer && longer.length > snippet.length) snippet = longer;
  }

  if (!snippet) return null;

  return {
    id: `wiki-${lang}-${slugify(canonicalTitle).slice(0, 48)}`,
    kind: "wikipedia",
    title: `Wikipedia (${lang}) — ${canonicalTitle}`,
    url: url ?? `https://${lang}.wikipedia.org/wiki/${encoded}`,
    snippet: snippet.slice(0, 2500),
    origin: "live",
  };
}

async function fetchWikipediaExtract(
  title: string,
  lang = "en",
): Promise<string | null> {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  url.searchParams.set("action", "query");
  url.searchParams.set("prop", "extracts");
  url.searchParams.set("exintro", "1");
  url.searchParams.set("explaintext", "1");
  url.searchParams.set("redirects", "1");
  url.searchParams.set("titles", title);
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    query?: { pages?: Record<string, { extract?: string }> };
  };
  const page = Object.values(data.query?.pages ?? {})[0];
  return page?.extract?.trim() || null;
}
