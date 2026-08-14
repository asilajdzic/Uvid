import { isWorkplaceRelevant } from "@/lib/signals/relevance";
import { env } from "@/lib/env";
import type { PublicSignal } from "@/lib/types";

const USER_AGENT =
  "Uvid/0.1 (employer signal synthesis; educational project)";

const ARCTIC_BASE = "https://arctic-shift.photon-reddit.com/api";

export interface PullPushItem {
  id?: string;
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

  const arctic = await fetchArcticWorkplaceSignals(name);
  if (arctic.length > 0) return arctic.slice(0, 10);
  if (env.onVercel) return [];

  const comments = await pullPush("comment", name, 40);
  return mapPullPushItems(name, comments, "reddit-c").slice(0, 10);
}

async function fetchArcticWorkplaceSignals(
  companyName: string,
): Promise<PublicSignal[]> {
  const encoded = encodeURIComponent(companyName);
  // Comment body search is where BiH employers actually show up. Keep it
  // sequential — Arctic 422s parallel bursts with "slow down".
  let comments = await arcticSearch(
    `/comments/search?subreddit=bih&body=${encoded}&limit=20`,
  );
  let posts: PullPushItem[] = [];

  if (!env.onVercel && comments.length < 3) {
    posts = await arcticSearch(
      `/posts/search?subreddit=bih&query=${encoded}&limit=10`,
    );
  }

  if (!env.onVercel && comments.length + posts.length < 2) {
    for (const subreddit of ["bosnia", "sarajevo"] as const) {
      comments = uniqueItems([
        ...comments,
        ...(await arcticSearch(
          `/comments/search?subreddit=${subreddit}&body=${encoded}&limit=15`,
        )),
      ]);
      if (comments.length >= 3) break;
      posts = uniqueItems([
        ...posts,
        ...(await arcticSearch(
          `/posts/search?subreddit=${subreddit}&query=${encoded}&limit=8`,
        )),
      ]);
      if (comments.length + posts.length >= 3) break;
    }
  }

  posts = uniqueItems(posts).slice(0, 3);
  comments = uniqueItems(comments).slice(0, 25);
  if (posts.length === 0 && comments.length === 0) return [];

  const threadComments: PullPushItem[] = [];
  for (const post of posts) {
    const id = redditId(post.id);
    if (!id) continue;
    threadComments.push(
      ...(await arcticSearch(`/comments/search?link_id=${id}&limit=50`)),
    );
  }

  return [
    ...mapPullPushItems(companyName, posts, "reddit-s"),
    ...mapPullPushItems(
      companyName,
      uniqueItems([...comments, ...threadComments]),
      "reddit-c",
    ),
  ];
}

async function arcticSearch(path: string): Promise<PullPushItem[]> {
  const attempts = env.onVercel ? 1 : 2;
  const timeoutMs = env.onVercel ? 5000 : 12000;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) {
      await new Promise((resolve) => setTimeout(resolve, 1600));
    }
    try {
      const response = await fetch(`${ARCTIC_BASE}${path}`, {
        headers: {
          Accept: "application/json",
          "User-Agent": USER_AGENT,
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.status === 429 || response.status === 422) {
        continue;
      }
      if (!response.ok) return [];
      const data = (await response.json()) as {
        data?: PullPushItem[];
        error?: string;
      };
      if (!Array.isArray(data.data)) return [];
      return data.data;
    } catch {
      // Retry once on timeout / network.
    }
  }
  return [];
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
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { data?: PullPushItem[] };
    return data.data ?? [];
  } catch {
    return [];
  }
}

export function keepRedditItem(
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
  return (
    local &&
    /firma|kompanij|industrija|farmaceut|apotek|poslodavc|zarad|maraka|predstavni/i.test(
      text,
    )
  );
}

function uniqueItems(items: PullPushItem[]): PullPushItem[] {
  const seen = new Set<string>();
  const unique: PullPushItem[] = [];
  for (const item of items) {
    const key = redditId(item.id) || item.permalink || `${item.title}-${item.body}`;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}

function redditId(value?: string): string | undefined {
  if (!value) return undefined;
  return value.replace(/^t[13]_/, "");
}

function redditUrl(permalink?: string): string | undefined {
  if (!permalink) return undefined;
  if (permalink.startsWith("http")) return permalink;
  return `https://www.reddit.com${permalink.startsWith("/") ? "" : "/"}${permalink}`;
}
