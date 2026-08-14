import { THEME_IDS } from "@/lib/synthesis/schema";
import { routeSignalToThemes } from "@/lib/synthesis/theme-routing";
import { THEME_TITLES } from "@/lib/types";
import type {
  CompanyBriefing,
  PublicSignal,
  ThemeInsight,
} from "@/lib/types";
import type { ModelBriefing } from "@/lib/synthesis/schema";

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
    summary:
      "Not enough public discussion to describe this theme yet. Treat it as unknown, not negative.",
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
  );

  const cited = themes.reduce((count, theme) => count + theme.sources.length, 0);

  return {
    slug: input.slug,
    name: input.name,
    headline: input.model.headline,
    synthesizedSummary: input.model.synthesizedSummary,
    overallConfidence: input.model.overallConfidence,
    sourceCount: Math.min(cited || input.signals.length, 5),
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
      const excerpt = signal.snippet.slice(0, 240);
      if (excerpt && !theme.thin.includes(excerpt)) {
        theme.thin = [...theme.thin, excerpt].slice(0, 8);
      }
      if (theme.confidence === "unknown") {
        theme.confidence = "low";
        theme.summary =
          "Public discussion mentions this, but it is unofficial (Reddit/forum/job boards), not a salary survey. " +
          theme.summary;
        theme.unknown = theme.unknown.filter(
          (item) => !/official|no public|not in sources|no corroborated/i.test(item),
        );
      }
    }
  }

  return THEME_IDS.map((id) => byId.get(id)).filter(
    (theme): theme is ThemeInsight => Boolean(theme),
  );
}
