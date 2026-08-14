import type { PublicSignal, ThemeId } from "@/lib/types";

const COMPENSATION_TERMS =
  /plata|pla[cć]e?|salar|pay|wage|nadnic|compensat|neto|bruto|maraka|\d[\d.\s]*\s?(km|bam)/i;

const WORK_LIFE_TERMS =
  /work.?life|wlb|hours|sati|satnic|smjena|smena|odmor|godi[sš]nj|prekovremen|radno ?vrijeme|radno ?vreme|remote|od ku[cć]e|bolovanje|home ?office/i;

const CULTURE_TERMS =
  /cultur|iskustv|kolege|kolega|menad[zž]er|poslodavc|atmosfera|tim|toksic|mobing|zaposlen|posao|štela|stela/i;

const ROUTABLE = new Set(["forum", "other", "news"]);

export function routeSignalToThemes(signal: PublicSignal): ThemeId[] {
  if (!ROUTABLE.has(signal.kind)) return [];
  const text = `${signal.title} ${signal.snippet}`;
  const themes: ThemeId[] = [];
  if (COMPENSATION_TERMS.test(text)) themes.push("compensation");
  if (WORK_LIFE_TERMS.test(text)) themes.push("work-life");
  if (CULTURE_TERMS.test(text)) themes.push("culture");
  return themes;
}
