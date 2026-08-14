import { gatherSignals } from "@/lib/signals/gather";
import { unknownBriefing } from "@/lib/synthesis/fallback";
import { requestGeminiBriefing, SynthesisError } from "@/lib/synthesis/gemini";
import { toCompanyBriefing } from "@/lib/synthesis/map";
import { PRIMARY_THEME_IDS, type CompanyBriefing } from "@/lib/types";
import { cache } from "react";

const TTL_MS = 5 * 60 * 1000;
const briefingCache = new Map<string, { at: number; value: CompanyBriefing }>();

export const getCompanyBriefing = cache(async function getCompanyBriefing(
  slug: string,
  nameHint?: string,
): Promise<CompanyBriefing> {
  const key = `${slug}::${nameHint ?? ""}`;
  const hit = briefingCache.get(key);
  if (
    hit &&
    Date.now() - hit.at < TTL_MS &&
    hit.value.synthesisStatus !== "fallback"
  ) {
    return hit.value;
  }

  const gathered = await gatherSignals({ slug, nameHint });

  if (gathered.signals.length === 0) {
    const empty = unknownBriefing({
      slug: gathered.slug,
      name: gathered.name,
      origin: "none",
      reason: "No public snippets were found for this name.",
    });
    briefingCache.set(key, { at: Date.now(), value: empty });
    return empty;
  }

  try {
    const model = await requestGeminiBriefing({
      companyName: gathered.name,
      signals: gathered.signals,
    });

    const briefing = toCompanyBriefing({
      slug: gathered.slug,
      name: gathered.name,
      signals: gathered.signals,
      origin: gathered.origin,
      model,
    });
    const hasFacts = briefing.themes.some(
      (theme) => theme.supported.length > 0 || theme.thin.length > 0,
    );
    const primaryFilled = briefing.themes.some(
      (theme) =>
        PRIMARY_THEME_IDS.includes(theme.id) &&
        theme.confidence !== "unknown",
    );
    if (hasFacts && primaryFilled) {
      briefingCache.set(key, { at: Date.now(), value: briefing });
    }
    return briefing;
  } catch (error) {
    console.error(error);
    const reason =
      error instanceof SynthesisError
        ? error.message
        : "We could not finish this briefing.";

    return unknownBriefing({
      slug: gathered.slug,
      name: gathered.name,
      signals: gathered.signals,
      origin: gathered.origin,
      reason,
    });
  }
});
