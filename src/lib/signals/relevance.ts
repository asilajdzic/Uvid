export const WORKPLACE_TERMS =
  /cultur|compensat|salar|pay|wage|equity|benefit|work.?life|wlb|hours|remote|layoff|burnout|manager|hiring|employee|workplace|perk|iskustv|plata|pla[cć]e?|nadnic|prekovremen|otkaz|otpremnin|radno ?vrijeme|radno ?vreme|home ?office|od ku[cć]e|smjena|smena|menad[zž]er|kolege|kolega|poslodavac|beneficij|bolovanje|godi[sš]nj|preoptere[cć]|oglas|posao|zaposlen|satnic|\bsati\b|odmor|ugovor|neto|bruto/i;

export function isWorkplaceRelevant(companyName: string, text: string): boolean {
  const haystack = text.toLowerCase();
  const name = companyName.toLowerCase().trim();
  if (!name) return false;
  const nameHit =
    haystack.includes(name) || haystack.includes(name.replace(/\s+/g, ""));
  if (!nameHit) return false;
  return WORKPLACE_TERMS.test(text);
}

export function bihSearchQueries(companyName: string): string[] {
  const q = companyName.trim();
  if (!q) return [];
  return [
    `"${q}" iskustva rada`,
    `"${q}" plata iskustvo`,
    `"${q}" plata`,
    `"${q}" iskustva`,
    `${q} site:plata.ba`,
    `${q} site:posao.ba`,
    `"${q}" site:facebook.com iskustva`,
    `${q} site:reddit.com`,
    `${q} plata site:reddit.com`,
  ];
}
