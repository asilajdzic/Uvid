import type { CompanyBriefing } from "@/lib/types";

/** Placeholder briefing used to demonstrate confidence UI on scaffold pages. */
export const demoBriefing: CompanyBriefing = {
  slug: "northwind-labs",
  name: "Northwind Labs",
  headline: "Sparse but consistent public trail — culture clearer than pay",
  synthesizedSummary:
    "Public discussion of Northwind Labs is limited. Where signals exist, they converge on a collaborative engineering culture and uneven managerial coaching. Compensation and career ladders are thinly documented; treat those themes as unresolved rather than negative.",
  overallConfidence: "low",
  sourceCount: 3,
  sourceCapacity: 5,
  lastUpdated: "2026-08-11",
  themes: [
    {
      id: "culture",
      title: "Culture & collaboration",
      summary:
        "Forum threads and a handful of reviews describe peer support and low internal politics. Sample size is small, but the tone is consistent across sources.",
      confidence: "high",
      sourceCount: 4,
      sourceCapacity: 5,
      supported: [
        "Engineers report helpful code review norms",
        "Little evidence of toxic escalation patterns",
      ],
      thin: ["Diversity and inclusion signals are almost absent"],
      unknown: ["How culture varies by office vs remote"],
      sources: [
        {
          id: "s1",
          kind: "forum",
          title: "Blind thread — eng culture",
          snippet: "People help each other ship…",
        },
        {
          id: "s2",
          kind: "glassdoor",
          title: "Glassdoor review cluster (n≈12)",
        },
      ],
    },
    {
      id: "compensation",
      title: "Compensation",
      summary:
        "Pay bands are rarely stated in public. A few LinkedIn posts imply mid-market cash with equity upside, but there is not enough independent corroboration to claim a pattern.",
      confidence: "low",
      sourceCount: 2,
      sourceCapacity: 5,
      supported: [],
      thin: ["Anecdotal equity mentions without ranges"],
      unknown: [
        "Base salary competitiveness by level",
        "Bonus predictability",
        "Benefits detail",
      ],
      sources: [
        {
          id: "s3",
          kind: "linkedin",
          title: "Recruiter post — leveling note",
        },
      ],
    },
    {
      id: "leadership",
      title: "Leadership",
      summary:
        "Almost no durable public record of executive communication or manager quality beyond hiring announcements.",
      confidence: "unknown",
      sourceCount: 1,
      sourceCapacity: 5,
      supported: [],
      thin: [],
      unknown: [
        "Manager coaching quality",
        "Executive transparency",
        "Org stability after recent funding",
      ],
      sources: [
        {
          id: "s4",
          kind: "news",
          title: "Series B announcement — TechCrunch",
        },
      ],
    },
  ],
  gaps: [
    "No recent Indeed review volume",
    "No glassdoor CEO approval sample large enough to cite",
    "No verified layoff or restructuring coverage",
  ],
};
