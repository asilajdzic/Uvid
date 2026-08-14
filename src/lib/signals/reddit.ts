import { isWorkplaceRelevant } from "@/lib/signals/relevance";
import type { PublicSignal } from "@/lib/types";

const USER_AGENT =
  "Uvid/0.1 (employer signal synthesis; educational project)";

export interface PullPushItem {
  body?: string;
  title?: string;
  selftext?: string;
  subreddit?: string;
  permalink?: string;
  created_utc?: number | string;
}

export function mapPullPushItems(
  companyName: string,
  items: PullPushItem[],
  prefix: string,
): PublicSignal[] {
  const seen = new Set<string>();
  const signals: PublicSignal[] = [];

  for (const [index, item] of items.entries()) {
    const text = `${item.title ?? ""} ${item.selftext ?? ""} ${item.body ?? ""}`;
    if (!keepRedditItem(companyName, item, text)) continue;
    const url = redditUrl(item.permalink);
    const key = url || `${item.subreddit}-${item.title}-${item.body}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const snippet = (item.body || item.selftext || item.title || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 900);
    if (!snippet) continue;

    const created =
      typeof item.created_utc === "number"
        ? item.created_utc
        : Number(item.created_utc);

    signals.push({
      id: `${prefix}-${index}`,
      kind: "forum",
      title: `Reddit r/${item.subreddit ?? "search"} — ${
        item.title || snippet.slice(0, 80)
      }`,
      url,
      publishedAt: Number.isFinite(created)
        ? new Date(created * 1000).toISOString()
        : undefined,
      snippet,
      origin: "live",
    });
  }

  return signals;
}

export async function fetchRedditWorkplaceSignals(
  companyName: string,
): Promise<PublicSignal[]> {
  const name = companyName.trim();
  if (!name) return [];

  const [comments, payComments, posts] = await Promise.all([
    pullPush("comment", name, 50),
    pullPush("comment", `${name} plata`, 20),
    pullPush("submission", name, 20),
  ]);

  return [
    ...mapPullPushItems(name, comments, "reddit-c"),
    ...mapPullPushItems(name, payComments, "reddit-p"),
    ...mapPullPushItems(name, posts, "reddit-s"),
  ].slice(0, 10);
}

async function pullPush(
  kind: "comment" | "submission",
  query: string,
  size: number,
): Promise<PullPushItem[]> {
  const url = new URL(`https://api.pullpush.io/reddit/search/${kind}/`);
  url.searchParams.set("q", query);
  url.searchParams.set("size", String(size));

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { data?: PullPushItem[] };
    return data.data ?? [];
  } catch {
    return [];
  }
}

function keepRedditItem(
  companyName: string,
  item: PullPushItem,
  text: string,
): boolean {
  if (isWorkplaceRelevant(companyName, text)) return true;
  const name = companyName.toLowerCase();
  const haystack = text.toLowerCase();
  const named =
    haystack.includes(name) || haystack.includes(name.replace(/\s+/g, ""));
  if (!named) return false;
  const local = /^(bih|bosnia|sarajevo)$/i.test(item.subreddit ?? "");
  return local && /firma|kompanij|industrija|farmaceut|apotek/i.test(text);
}

function redditUrl(permalink?: string): string | undefined {
  if (!permalink) return undefined;
  if (permalink.startsWith("http")) return permalink;
  return `https://www.reddit.com${permalink.startsWith("/") ? "" : "/"}${permalink}`;
}
