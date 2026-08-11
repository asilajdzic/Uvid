export type ConfidenceLevel = "high" | "low" | "unknown";

export type SignalSourceKind =
  | "glassdoor"
  | "indeed"
  | "linkedin"
  | "news"
  | "forum"
  | "other";

export type ThemeId =
  | "culture"
  | "compensation"
  | "leadership"
  | "growth"
  | "work-life"
  | "stability";

export interface SourceRef {
  id: string;
  kind: SignalSourceKind;
  title: string;
  url?: string;
  publishedAt?: string;
  snippet?: string;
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
}
