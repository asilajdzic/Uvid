import { fetchBihWorkplaceSignals } from "@/lib/signals/bih";
import { isWorkplaceRelevant } from "@/lib/signals/relevance";
import type { PublicSignal } from "@/lib/types";

export { isWorkplaceRelevant } from "@/lib/signals/relevance";

const USER_AGENT =
  "Uvid/0.1 (employer signal synthesis; educational project)";

interface HnHit {
  objectID?: string;
  title?: string;
  url?: string;
  story_text?: string;
  comment_text?: string;
  created_at?: string;
  points?: number;
  num_comments?: number;
}

export async function fetchWorkplaceSignals(
  companyName: string,
): Promise<PublicSignal[]> {
  const [bih, forum, wiki] = await Promise.all([
    fetchBihWorkplaceSignals(companyName),
    fetchHnThreads(companyName),
    fetchWorkplaceWikipedia(companyName),
  ]);
  return [...bih, ...forum, ...wiki].slice(0, 18);
}

async function fetchHnThreads(companyName: string): Promise<PublicSignal[]> {
  const queries = [
    `${companyName} workplace culture`,
    `${companyName} salary compensation`,
    `${companyName} work life balance`,
  ];

  const batches = await Promise.all(
    queries.map(async (query, index) => {
      const url = new URL("https://hn.algolia.com/api/v1/search");
      url.searchParams.set("query", query);
      url.searchParams.set("hitsPerPage", "4");
      url.searchParams.set("tags", "story");

      const response = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return [];
      const data = (await response.json()) as { hits?: HnHit[] };
      return (data.hits ?? [])
        .filter((hit) =>
          isWorkplaceRelevant(
            companyName,
            `${hit.title ?? ""} ${hit.story_text ?? ""}`,
          ),
        )
        .slice(0, 2)
        .map((hit, hitIndex) => {
          const snippet = (
            hit.story_text ||
            hit.title ||
            "Hacker News discussion"
          )
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 500);
          return {
            id: `hn-${index}-${hitIndex}-${hit.objectID ?? hitIndex}`,
            kind: "forum" as const,
            title: `Hacker News — ${hit.title ?? "thread"}`,
            url:
              hit.url ||
              `https://news.ycombinator.com/item?id=${hit.objectID ?? ""}`,
            publishedAt: hit.created_at,
            snippet,
            origin: "live" as const,
          };
        });
    }),
  );

  const seen = new Set<string>();
  const unique: PublicSignal[] = [];
  for (const signal of batches.flat()) {
    const key = signal.url || signal.title;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(signal);
  }
  return unique.slice(0, 6);
}

async function fetchWorkplaceWikipedia(
  companyName: string,
): Promise<PublicSignal[]> {
  const langs = ["bs", "en"] as const;
  const batches = await Promise.all(
    langs.map(async (lang) => {
      const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
      url.searchParams.set("action", "query");
      url.searchParams.set("list", "search");
      url.searchParams.set(
        "srsearch",
        `"${companyName}" (culture OR compensation OR employees OR workplace OR plata OR iskustva OR zaposleni)`,
      );
      url.searchParams.set("srlimit", "4");
      url.searchParams.set("format", "json");
      url.searchParams.set("origin", "*");

      const response = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return [];
      const data = (await response.json()) as {
        query?: { search?: Array<{ title?: string; snippet?: string }> };
      };

      return (data.query?.search ?? [])
        .filter((page) => {
          const title = page.title ?? "";
          if (title.toLowerCase() === companyName.toLowerCase()) return false;
          const snippet = stripHtml(page.snippet ?? "");
          return isWorkplaceRelevant(companyName, `${title} ${snippet}`);
        })
        .slice(0, 2)
        .map((page, index) => ({
          id: `wiki-work-${lang}-${index}-${(page.title ?? "page").slice(0, 24)}`,
          kind: "wikipedia" as const,
          title: `Wikipedia (${lang}) — ${page.title}`,
          url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent((page.title ?? "").replace(/ /g, "_"))}`,
          snippet: stripHtml(page.snippet ?? ""),
          origin: "live" as const,
        }));
    }),
  );
  return batches.flat();
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
