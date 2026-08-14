import type { PublicSignal } from "@/lib/types";

export interface CorpusCompany {
  slug: string;
  name: string;
  aliases: string[];
  signals: PublicSignal[];
}

/**
 * Seeded public-style snippets for demo / fallback when live search is thin.
 * Northwind Labs is fictional on purpose so we never pretend scraped reviews exist.
 */
export const signalCorpus: CorpusCompany[] = [
  {
    slug: "northwind-labs",
    name: "Northwind Labs",
    aliases: ["northwind", "northwind labs"],
    signals: [
      {
        id: "nw-forum-1",
        kind: "forum",
        title: "Blind-style thread: engineering culture",
        snippet:
          "Small sample. Two engineers said code review is patient and people help each other ship. One said manager coaching is uneven. No one posted pay bands.",
        origin: "corpus",
      },
      {
        id: "nw-glassdoor-1",
        kind: "glassdoor",
        title: "Public review cluster note (n≈12, demo corpus)",
        snippet:
          "A handful of older reviews mention collaborative peers and low internal politics. Volume is too small to treat as a rating. Compensation comments are almost absent.",
        origin: "corpus",
      },
      {
        id: "nw-linkedin-1",
        kind: "linkedin",
        title: "Recruiter leveling note",
        snippet:
          "A public recruiter post described mid-market cash with equity upside for senior IC roles. No ranges. Not independently corroborated.",
        origin: "corpus",
      },
      {
        id: "nw-forum-2",
        kind: "forum",
        title: "Forum note: hours and remote",
        snippet:
          "Three comments said core hours are 10–4 and Fridays are quiet. One person said on-call for a launch week ran late. No formal remote policy was posted.",
        origin: "corpus",
      },
      {
        id: "nw-news-1",
        kind: "news",
        title: "Series B announcement",
        snippet:
          "A tech press brief reported a Series B and a hiring push in product engineering. No coverage of layoffs, culture, or leadership quality.",
        origin: "corpus",
      },
    ],
  },
];

export function findCorpusCompany(query: string): CorpusCompany | undefined {
  const needle = query.trim().toLowerCase();
  if (!needle) return undefined;
  return signalCorpus.find(
    (company) =>
      company.slug === needle ||
      company.name.toLowerCase() === needle ||
      company.aliases.some((alias) => alias === needle) ||
      company.slug === needle.replace(/\s+/g, "-"),
  );
}

export function findCorpusBySlug(slug: string): CorpusCompany | undefined {
  return signalCorpus.find((company) => company.slug === slug);
}
