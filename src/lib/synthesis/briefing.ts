import { gatherSignals } from "@/lib/signals/gather";
import { unknownBriefing } from "@/lib/synthesis/fallback";
import { requestGeminiBriefing, SynthesisError } from "@/lib/synthesis/gemini";
import { toCompanyBriefing } from "@/lib/synthesis/map";
import type { CompanyBriefing } from "@/lib/types";
import { cache } from "react";

/** Free-tier: do not re-call Gemini on every refresh. */
const SUCCESS_TTL_MS = 45 * 60 * 1000;
const ERROR_TTL_MS = 10 * 60 * 1000;
const briefingCache = new Map<string, { at: number; value: CompanyBriefing }>();

function cacheTtl(briefing: CompanyBriefing): number {
  return briefing.synthesisStatus === "fallback" ? ERROR_TTL_MS : SUCCESS_TTL_MS;
}

export const getCompanyBriefing = cache(async function getCompanyBriefing(
  slug: string,
  nameHint?: string,
): Promise<CompanyBriefing> {
  const key = `${slug}::${nameHint ?? ""}`;
  const hit = briefingCache.get(key);
  if (hit && Date.now() - hit.at < cacheTtl(hit.value)) {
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
    briefingCache.set(key, { at: Date.now(), value: briefing });
    return briefing;
  } catch (error) {
    console.error(error);
    const reason =
      error instanceof SynthesisError
        ? error.message
        : "We could not finish this briefing.";

    const fallback = unknownBriefing({
      slug: gathered.slug,
      name: gathered.name,
      signals: gathered.signals,
      origin: gathered.origin,
      reason,
    });
    briefingCache.set(key, { at: Date.now(), value: fallback });
    return fallback;
  }
});
