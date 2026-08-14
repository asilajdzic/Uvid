export type ConfidenceLevel = "high" | "low" | "unknown";

export type SignalSourceKind =
  | "glassdoor"
  | "indeed"
  | "linkedin"
  | "news"
  | "forum"
  | "wikipedia"
  | "wikidata"
  | "other";

export type ThemeId =
  | "culture"
  | "compensation"
  | "leadership"
  | "growth"
  | "work-life"
  | "stability";

export type SignalOrigin = "live" | "corpus" | "mixed" | "none";

export type SynthesisStatus = "ok" | "fallback";

export interface SourceRef {
  id: string;
  kind: SignalSourceKind;
  title: string;
  url?: string;
  publishedAt?: string;
  snippet?: string;
  origin?: "live" | "corpus";
}

export interface ThemeInsight {
  id: ThemeId;
  title: string;
  summary: string;
  confidence: ConfidenceLevel;
  /** Filled source slots out of max (aperture), not a review score. */
  sourceCount: number;
  sourceCapacity?: number;
  supported: string[];
  thin: string[];
  unknown: string[];
  sources: SourceRef[];
}

export interface CompanyBriefing {
  slug: string;
  name: string;
  headline: string;
  synthesizedSummary: string;
  overallConfidence: ConfidenceLevel;
  sourceCount: number;
  sourceCapacity?: number;
  lastUpdated?: string;
  themes: ThemeInsight[];
  gaps: string[];
  signalOrigin?: SignalOrigin;
  synthesisStatus?: SynthesisStatus;
  fallbackReason?: string;
}

export interface PublicSignal {
  id: string;
  kind: SignalSourceKind;
  title: string;
  url?: string;
  publishedAt?: string;
  snippet: string;
  origin: "live" | "corpus";
}

export const THEME_TITLES: Record<ThemeId, string> = {
  compensation: "Compensation",
  culture: "Culture",
  "work-life": "Work-life balance",
  growth: "Growth & career",
  leadership: "Leadership",
  stability: "Stability",
};

/** What a job seeker usually needs first. */
export const PRIMARY_THEME_IDS: ThemeId[] = [
  "compensation",
  "culture",
  "work-life",
];

export const ALL_THEME_IDS = Object.keys(THEME_TITLES) as ThemeId[];
