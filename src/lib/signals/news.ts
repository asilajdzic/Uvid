import { env } from "@/lib/env";
import type { PublicSignal } from "@/lib/types";

interface NewsApiArticle {
  title?: string;
  description?: string;
  url?: string;
  publishedAt?: string;
  source?: { name?: string };
}

export async function fetchNewsSignals(
  companyName: string,
): Promise<PublicSignal[]> {
  if (!env.newsApiKey) return [];

  const url = new URL("https://newsapi.org/v2/everything");
  url.searchParams.set(
    "q",
    `"${companyName}" AND (culture OR salary OR compensation OR "work life" OR workplace OR layoff OR remote OR hiring OR benefits)`,
  );
  url.searchParams.set("pageSize", "5");
  url.searchParams.set("language", "en");
  url.searchParams.set("sortBy", "publishedAt");

  const response = await fetch(url, {
    headers: { "X-Api-Key": env.newsApiKey },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return [];

  const data = (await response.json()) as { articles?: NewsApiArticle[] };
  return (data.articles ?? [])
    .filter((article) => article.title && (article.description || article.url))
    .slice(0, 5)
    .map((article, index) => ({
      id: `news-${index + 1}`,
      kind: "news" as const,
      title: `${article.source?.name ?? "News"} — ${article.title}`,
      url: article.url,
      publishedAt: article.publishedAt,
      snippet: article.description ?? article.title ?? "",
      origin: "live" as const,
    }));
}
