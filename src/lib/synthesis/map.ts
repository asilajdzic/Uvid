import { clampConfidence, strongerConfidence } from "@/lib/confidence";
import { THEME_IDS } from "@/lib/synthesis/schema";
import { routeSignalToThemes } from "@/lib/synthesis/theme-routing";
import { PRIMARY_THEME_IDS, THEME_TITLES } from "@/lib/types";
import type {
  CompanyBriefing,
  ConfidenceLevel,
  PublicSignal,
  ThemeInsight,
} from "@/lib/types";
import type { ModelBriefing } from "@/lib/synthesis/schema";

const ENCYCLOPEDIA_KINDS = new Set(["wikipedia", "wikidata"]);
const UNKNOWN_THEME_SUMMARY =
  "Not enough public discussion to describe this theme yet. Treat it as unknown, not negative.";

export function toCompanyBriefing(input: {
  slug: string;
  name: string;
  signals: PublicSignal[];
  origin: CompanyBriefing["signalOrigin"];
  model: ModelBriefing;
}): CompanyBriefing {
  const byId = new Map(input.signals.map((signal) => [signal.id, signal]));

  const themesFromModel = input.model.themes.map((theme) => {
    const sources = theme.sourceIds
      .map((id) => byId.get(id))
      .filter((signal): signal is PublicSignal => Boolean(signal));

    const insight: ThemeInsight = {
      id: theme.id,
      title: THEME_TITLES[theme.id],
      summary: theme.summary,
      confidence: theme.confidence,
      sourceCount: Math.min(sources.length, 5),
      sourceCapacity: 5,
      supported: theme.supported,
      thin: theme.thin,
      unknown: theme.unknown,
      sources: sources.map((source) => ({
        id: source.id,
        kind: source.kind,
        title: source.title,
        url: source.url,
        publishedAt: source.publishedAt,
        snippet: source.snippet,
        origin: source.origin,
      })),
    };
    return insight;
  });

  const missingThemes = THEME_IDS.filter(
    (id) => !themesFromModel.some((theme) => theme.id === id),
  ).map((id) => ({
    id,
    title: THEME_TITLES[id],
    summary: UNKNOWN_THEME_SUMMARY,
    confidence: "unknown" as const,
    sourceCount: 0,
    sourceCapacity: 5,
    supported: [],
    thin: [],
    unknown: ["No public signal for this theme"],
    sources: [],
  }));

  const themes = attachUnofficialThemeSources(
    [...themesFromModel, ...missingThemes].sort(
      (a, b) => THEME_IDS.indexOf(a.id) - THEME_IDS.indexOf(b.id),
    ),
    input.signals,
  ).map(applyEvidenceCeiling);

  const primary = themes.filter((theme) => PRIMARY_THEME_IDS.includes(theme.id));
  const primarySourceIds = new Set(
    primary.flatMap((theme) => theme.sources.map((source) => source.id)),
  );
  const overallCount = Math.min(primarySourceIds.size, 5);
  const strongestPrimary = primary.reduce<ConfidenceLevel>(
    (best, theme) => strongerConfidence(best, theme.confidence),
    "unknown",
  );

  return {
    slug: input.slug,
    name: input.name,
    headline: input.model.headline,
    synthesizedSummary: enrichSynthesizedSummary(
      input.model.synthesizedSummary,
      themes,
    ),
    overallConfidence: clampConfidence(strongestPrimary, overallCount),
    sourceCount: overallCount,
    sourceCapacity: 5,
    lastUpdated: new Date().toISOString().slice(0, 10),
    themes,
    gaps: input.model.gaps,
    signalOrigin: input.origin,
    synthesisStatus: "ok",
  };
}

function attachUnofficialThemeSources(
  themes: ThemeInsight[],
  signals: PublicSignal[],
): ThemeInsight[] {
  const byId = new Map(themes.map((theme) => [theme.id, { ...theme }]));

  for (const signal of signals) {
    for (const themeId of routeSignalToThemes(signal)) {
      const theme = byId.get(themeId);
      if (!theme) continue;
      if (theme.sources.some((source) => source.id === signal.id)) continue;
      theme.sources.push({
        id: signal.id,
        kind: signal.kind,
        title: signal.title,
        url: signal.url,
        publishedAt: signal.publishedAt,
        snippet: signal.snippet,
        origin: signal.origin,
      });
      theme.sourceCount = Math.min(theme.sources.length, 5);
      const excerpt = signal.snippet.slice(0, 240).trim();
      if (excerpt && !theme.thin.includes(excerpt)) {
        theme.thin = [...theme.thin, excerpt].slice(0, 8);
      }
      if (theme.confidence === "unknown") {
        theme.confidence = "low";
        theme.unknown = theme.unknown.filter(
          (item) => !/official|no public|not in sources|no corroborated/i.test(item),
        );
      }
      if (excerpt && isPlaceholderSummary(theme.summary)) {
        theme.summary = excerpt;
      }
    }
  }

  return THEME_IDS.map((id) => byId.get(id)).filter(
    (theme): theme is ThemeInsight => Boolean(theme),
  );
}

function applyEvidenceCeiling(theme: ThemeInsight): ThemeInsight {
  const sources = PRIMARY_THEME_IDS.includes(theme.id)
    ? theme.sources.filter((source) => !ENCYCLOPEDIA_KINDS.has(source.kind))
    : theme.sources;
  const sourceCount = Math.min(sources.length, 5);
  const confidence = clampConfidence(theme.confidence, sourceCount);

  if (sourceCount === 0) {
    return {
      ...theme,
      sources: [],
      sourceCount: 0,
      confidence: "unknown",
      supported: [],
      thin: [],
      unknown: ["No public signal for this theme"],
      summary: UNKNOWN_THEME_SUMMARY,
    };
  }

  return { ...theme, sources, sourceCount, confidence };
}

const PLACEHOLDER_SUMMARY =
  /no official|not enough public|no public signal|treat it as unknown|no corroborated|not in sources|encyclopedia only/i;

const WORKPLACE_FINDING =
  /plata|pla[cć]e|salar|pay|wage|maraka|\bbam\b|\bkm\b|neto|bruto|iskustv|sati|smjena|odmor|hour|cultur|burnout|otkaz|kolege|tim/i;

function isPlaceholderSummary(summary: string): boolean {
  return (
    summary === UNKNOWN_THEME_SUMMARY || PLACEHOLDER_SUMMARY.test(summary)
  );
}

function primaryQuotes(themes: ThemeInsight[]): string[] {
  const seen = new Set<string>();
  const quotes: string[] = [];
  for (const theme of themes) {
    if (!PRIMARY_THEME_IDS.includes(theme.id)) continue;
    for (const text of [...theme.supported, ...theme.thin]) {
      const value = text.trim();
      if (!value || seen.has(value)) continue;
      seen.add(value);
      quotes.push(value);
    }
  }
  return quotes;
}

function enrichSynthesizedSummary(
  summary: string,
  themes: ThemeInsight[],
): string {
  const quotes = primaryQuotes(themes).filter((quote) => {
    const needle = quote.slice(0, 32).trim();
    return needle.length < 10 || !summary.includes(needle);
  });
  if (quotes.length === 0) return summary;
  if (WORKPLACE_FINDING.test(summary)) return summary;
  return `${summary.trim()} ${quotes.slice(0, 2).join(" ")}`.trim();
}

export function themeFindingQuotes(theme: ThemeInsight): Array<{
  label: "Supported" | "Thin";
  text: string;
}> {
  const seen = new Set<string>();
  const items: Array<{ label: "Supported" | "Thin"; text: string }> = [];
  const summary = theme.summary.trim();

  for (const text of theme.supported) {
    const value = text.trim();
    if (!value || seen.has(value)) continue;
    seen.add(value);
    items.push({ label: "Supported", text: value });
  }
  for (const text of theme.thin) {
    const value = text.trim();
    if (!value || seen.has(value) || value === summary) continue;
    seen.add(value);
    items.push({ label: "Thin", text: value });
  }
  return items.slice(0, 4);
}
