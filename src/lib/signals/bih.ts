import { fetchRedditWorkplaceSignals } from "@/lib/signals/reddit";
import {
  bihSearchQueries,
  isWorkplaceRelevant,
} from "@/lib/signals/relevance";
import { env } from "@/lib/env";
import type { PublicSignal } from "@/lib/types";

const USER_AGENT =
  "Uvid/0.1 (employer signal synthesis; educational project)";

const BOSNIAN_HEADERS = {
  Accept: "text/html",
  "Accept-Language": "bs-BA,bs;q=0.9,hr;q=0.8,sr;q=0.7",
  "User-Agent": USER_AGENT,
};

const FETCH_ALLOWLIST = [
  "plata.ba",
  "posao.ba",
  "mojposao.ba",
  "reddit.com",
  "klix.ba",
  "radiosarajevo.ba",
  "avaz.ba",
  "n1info.ba",
  "faktor.ba",
];

const LOGIN_WALL = ["facebook.com", "fb.com", "instagram.com", "linkedin.com"];

interface WebHit {
  title: string;
  url: string;
  snippet: string;
}

export function unwrapDuckUrl(href: string): string {
  try {
    const url = new URL(href, "https://duckduckgo.com");
    const uddg = url.searchParams.get("uddg");
    if (uddg) return decodeURIComponent(uddg);
    return url.href;
  } catch {
    return href;
  }
}

export function parseDuckDuckGoHtml(html: string): WebHit[] {
  const hits: WebHit[] = [];
  const linkRe =
    /class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(html))) {
    const url = unwrapDuckUrl(decodeHtml(match[1] ?? ""));
    const title = stripHtml(match[2] ?? "");
    const after = html.slice(match.index, match.index + 1200);
    const snippetMatch =
      /class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|td|div)>/i.exec(after);
    const snippet = stripHtml(snippetMatch?.[1] ?? title);
    if (url.startsWith("http") && title) {
      hits.push({ title, url, snippet: snippet.slice(0, 500) });
    }
  }

  if (hits.length === 0) {
    const liteRe =
      /<a[^>]*rel="nofollow"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    while ((match = liteRe.exec(html))) {
      const url = unwrapDuckUrl(decodeHtml(match[1] ?? ""));
      const title = stripHtml(match[2] ?? "");
      if (url.startsWith("http") && title && !url.includes("duckduckgo.com")) {
        hits.push({ title, url, snippet: title });
      }
    }
  }

  return dedupeHits(hits).slice(0, 8);
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export async function fetchBihWorkplaceSignals(
  companyName: string,
): Promise<PublicSignal[]> {
  const [searchHits, reddit, news] = await Promise.all([
    searchIndexedWeb(companyName),
    fetchRedditWorkplaceSignals(companyName),
    searchBosnianNews(companyName),
  ]);
  const encoded = encodeURIComponent(companyName);
  const boardUrls = [
    `https://www.plata.ba/?s=${encoded}`,
    `https://www.mojposao.ba/poslovi?search%5Bkeyword%5D=${encoded}`,
    `https://www.posao.ba/?s=${encoded}`,
  ];
  const pageSnippets = await fetchAllowlistedPages(companyName, [
    ...(searchHits.map((hit) => hit.url).filter(Boolean) as string[]),
    ...boardUrls,
  ]);

  const merged = [...reddit, ...pageSnippets, ...searchHits, ...news];
  const seen = new Set<string>();
  const unique: PublicSignal[] = [];
  for (const signal of merged) {
    const key = signal.url || signal.title;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(signal);
  }
  return unique.slice(0, 12);
}

async function searchIndexedWeb(companyName: string): Promise<PublicSignal[]> {
  const queries = bihSearchQueries(companyName).slice(0, env.onVercel ? 2 : 4);
  const results: PublicSignal[] = [];
  for (let i = 0; i < queries.length; i += 2) {
    const batch = queries.slice(i, i + 2);
    const parts = await Promise.all(
      batch.map((query, offset) =>
        duckDuckGo(query, companyName, i + offset),
      ),
    );
    results.push(...parts.flat());
  }
  return results;
}

async function duckDuckGo(
  query: string,
  companyName: string,
  index: number,
): Promise<PublicSignal[]> {
  const endpoints = [
    (() => {
      const url = new URL("https://html.duckduckgo.com/html/");
      url.searchParams.set("q", query);
      url.searchParams.set("kl", "ba-bs");
      url.searchParams.set("kp", "-1");
      return url;
    })(),
    ...(env.onVercel
      ? []
      : [
          (() => {
            const url = new URL("https://lite.duckduckgo.com/lite/");
            url.searchParams.set("q", query);
            url.searchParams.set("kl", "ba-bs");
            return url;
          })(),
        ]),
  ];

  const timeoutMs = env.onVercel ? 3500 : 6000;
  for (const url of endpoints) {
    try {
      const response = await fetch(url, {
        headers: BOSNIAN_HEADERS,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) continue;
      const html = await response.text();
      const hits = parseDuckDuckGoHtml(html)
        .filter((hit) => keepIndexedHit(companyName, hit))
        .slice(0, 3)
        .map((hit, hitIndex) => toSignal(hit, `ddg-${index}-${hitIndex}`));
      if (hits.length > 0) return hits;
    } catch {
      // Try the next Bosnian search endpoint.
    }
  }
  return [];
}

async function searchBosnianNews(companyName: string): Promise<PublicSignal[]> {
  const query = `"${companyName}" (plata OR iskustva OR otkaz OR zaposleni)`;
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "bs-BA");
  url.searchParams.set("gl", "BA");
  url.searchParams.set("ceid", "BA:bs");

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
        "Accept-Language": "bs-BA,bs;q=0.9",
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return [];
    const xml = await response.text();
    return parseRssItems(xml)
      .filter((hit) => keepIndexedHit(companyName, hit))
      .slice(0, 4)
      .map((hit, index) => ({
        ...toSignal(hit, `news-bs-${index}`),
        kind: "news" as const,
      }));
  } catch {
    return [];
  }
}

function parseRssItems(xml: string): WebHit[] {
  const items: WebHit[] = [];
  const blockRe = /<item>([\s\S]*?)<\/item>/gi;
  let block: RegExpExecArray | null;
  while ((block = blockRe.exec(xml))) {
    const chunk = block[1] ?? "";
    const title = stripHtml(tagValue(chunk, "title") ?? "");
    const link = stripHtml(tagValue(chunk, "link") ?? "");
    const snippet = stripHtml(tagValue(chunk, "description") ?? title);
    if (title && link.startsWith("http")) {
      items.push({ title, url: link, snippet: snippet.slice(0, 500) });
    }
  }
  return items;
}

function tagValue(xml: string, tag: string): string | undefined {
  const match = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i").exec(
    xml,
  );
  return match?.[1]?.replace(/^<!\[CDATA\[|\]\]>$/g, "").trim();
}

function keepIndexedHit(companyName: string, hit: WebHit): boolean {
  const host = hostOf(hit.url);
  if (
    host.endsWith("plata.ba") ||
    host.endsWith("posao.ba") ||
    host.endsWith("mojposao.ba")
  ) {
    return true;
  }
  return isWorkplaceRelevant(
    companyName,
    `${hit.title} ${hit.snippet} ${hit.url}`,
  );
}

async function fetchAllowlistedPages(
  companyName: string,
  urls: string[],
): Promise<PublicSignal[]> {
  const unique = [...new Set(urls)].filter((url) => {
    const host = hostOf(url);
    if (!host) return false;
    if (LOGIN_WALL.some((wall) => host.endsWith(wall))) return false;
    return FETCH_ALLOWLIST.some((allowed) => host.endsWith(allowed));
  });

  const pages = await Promise.all(
    unique.slice(0, 6).map(async (url, index) => {
      try {
        const response = await fetch(url, {
          headers: {
            Accept: "text/html",
            "User-Agent": USER_AGENT,
          },
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) return null;
        const html = await response.text();
        const text = stripHtml(html).slice(0, 1500);
        const urlMentionsCompany = decodeURIComponent(url)
          .toLowerCase()
          .includes(companyName.toLowerCase());
        const relevant =
          urlMentionsCompany ||
          isWorkplaceRelevant(companyName, `${url} ${text}`);
        if (!relevant) return null;
        return toSignal(
          {
            title: pageTitle(html) || `${hostOf(url)} — ${companyName}`,
            url,
            snippet: text.slice(0, 700),
          },
          `page-${index}`,
        );
      } catch {
        return null;
      }
    }),
  );

  return pages.filter((signal): signal is PublicSignal => Boolean(signal));
}

function toSignal(hit: WebHit, id: string): PublicSignal {
  const host = hostOf(hit.url);
  const kind: PublicSignal["kind"] =
    host.endsWith("plata.ba") ||
    host.endsWith("posao.ba") ||
    host.endsWith("mojposao.ba")
      ? "other"
      : "forum";
  let label = host || "Web";
  if (host.endsWith("plata.ba")) label = "Plata.ba";
  else if (host.endsWith("mojposao.ba")) label = "MojPosao.ba";
  else if (host.endsWith("posao.ba")) label = "Posao.ba";
  else if (host.endsWith("facebook.com") || host.endsWith("fb.com")) {
    label = "Facebook (indexed)";
  } else if (host.endsWith("reddit.com")) label = "Reddit";

  return {
    id,
    kind,
    title: `${label} — ${hit.title}`.slice(0, 240),
    url: hit.url,
    snippet:
      hit.snippet ||
      "Indexed public snippet. Treat as thin unless corroborated.",
    origin: "live",
  };
}

function pageTitle(html: string): string | undefined {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = stripHtml(match?.[1] ?? "");
  return title || undefined;
}

function stripHtml(value: string) {
  return decodeHtml(
    value
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function dedupeHits(hits: WebHit[]): WebHit[] {
  const seen = new Set<string>();
  const unique: WebHit[] = [];
  for (const hit of hits) {
    if (seen.has(hit.url)) continue;
    seen.add(hit.url);
    unique.push(hit);
  }
  return unique;
}
