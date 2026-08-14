import { userFacingFallbackReason } from "@/lib/copy";
import { ALL_THEME_IDS, THEME_TITLES } from "@/lib/types";
import type {
  CompanyBriefing,
  ConfidenceLevel,
  PublicSignal,
  SignalOrigin,
  ThemeInsight,
} from "@/lib/types";

export function unknownBriefing(input: {
  slug: string;
  name: string;
  signals?: PublicSignal[];
  origin?: SignalOrigin;
  reason: string;
}): CompanyBriefing {
  const signals = input.signals ?? [];
  const sourceCount = Math.min(signals.length, 5);
  const reason = userFacingFallbackReason(input.reason);
  const themes: ThemeInsight[] = ALL_THEME_IDS.map((id) => ({
    id,
    title: THEME_TITLES[id],
    summary:
      "Not enough independent public evidence to describe this theme. Treat it as unknown, not negative.",
    confidence: "unknown" as ConfidenceLevel,
    sourceCount: 0,
    sourceCapacity: 5,
    supported: [],
    thin: [],
    unknown: ["No corroborated public signal for this theme"],
    sources: [],
  }));

  return {
    slug: input.slug,
    name: input.name,
    headline: "Public trail is too thin to synthesize with confidence",
    synthesizedSummary:
      "Uvid did not invent a picture of pay, culture, or work-life at this employer. Either public workplace signals were missing, or synthesis could not be validated. Unknown is the honest result.",
    overallConfidence: "unknown",
    sourceCount,
    sourceCapacity: 5,
    lastUpdated: new Date().toISOString().slice(0, 10),
    themes,
    gaps: [
      reason,
      "No verified compensation ranges",
      "No Plata.ba company salary page found",
      "No durable public record of workplace culture",
      "No corroborated work-life or hours policy",
    ],
    signalOrigin: input.origin ?? (signals.length ? "mixed" : "none"),
    synthesisStatus: "fallback",
    fallbackReason: reason,
  };
}
