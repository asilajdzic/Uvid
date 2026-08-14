import { matchKnownBihEmployers } from "@/lib/signals/bih-employers";
import { slugify } from "@/lib/slug";
import type { PublicSignal } from "@/lib/types";

const USER_AGENT =
  "Uvid/0.1 (employer signal synthesis; educational project)";

const BOSNIA_QID = "Q225";
const ORGANIZATION_QID = "Q43229";

const SEARCH_LANGS = ["bs", "hr", "sr"] as const;
const LABEL_LANGS = ["bs", "hr", "sr", "en", "sh"] as const;
const WIKI_SITES = [
  { site: "bswiki", lang: "bs" },
  { site: "hrwiki", lang: "hr" },
  { site: "shwiki", lang: "sh" },
  { site: "srwiki", lang: "sr" },
  { site: "enwiki", lang: "en" },
] as const;

const COMPANY_INSTANCE_IDS = new Set([
  "Q4830453", // business
  "Q783794", // company
  "Q6881511", // enterprise
  "Q891723", // public company
  "Q1058914", // credit institution
  "Q219577", // airline
  "Q161726", // bank
  "Q167037", // corporation
  "Q57660343",
  "Q11025207",
  "Q1331793",
  "Q2006957",
  "Q163740",
  "Q431289", // brand
  "Q7837944",
  "Q778575",
  "Q4671277",
  "Q484847",
  "Q134161", // joint-stock company (d.d. / a.d.)
  "Q166280", // S.A.
  "Q1589009", // privately held company
  "Q658255", // subsidiary
  "Q270791", // state-owned enterprise
  "Q17990971", // public enterprise
  "Q22687", // bank
  "Q507619", // supermarket chain
  "Q18509232", // limited liability company
]);

const EXCLUDE_INSTANCE_IDS = new Set([
  "Q41176",
  "Q811979",
  "Q811430",
  "Q3947",
  "Q515",
  "Q6256",
  "Q5",
  "Q11424",
  "Q16521",
  "Q23442",
  "Q8502",
  "Q4022",
  "Q1248784",
  "Q16970",
  "Q11755880",
  "Q27686",
  "Q33506",
  "Q16917",
  "Q3914",
  "Q2385804",
  "Q210272",
  "Q19860854",
  "Q47443726", // tennis tournament
  "Q47345468",
]);

const COMPANY_HINT =
  /company|corporation|incorporated|\binc\.?\b|\bltd\.?\b|\bllc\b|\bplc\b|gmbh|employer|business|startup|enterprise|conglomerate|multinational|brewery|supermarket|telecom|\bbank\b|kompanij|preduze[cć]e|poduze[cć]e|dru[sš]tv|\bd\.?\s?o\.?\s?o\.?\b|\bd\.?\s?d\.?\b|firma|poslodavac|banka|telekom|pivara|tvrtka|lanac/i;

export interface CompanyMatch {
  slug: string;
  name: string;
  hint: string;
  wikipediaTitle?: string;
  wikipediaLang?: string;
  wikidataId?: string;
}

interface SearchEntity {
  id: string;
  label?: string;
  description?: string;
}

interface WikidataEntity {
  id?: string;
  labels?: Record<string, { value?: string }>;
  descriptions?: Record<string, { value?: string }>;
  claims?: Record<
    string,
    Array<{
      mainsnak?: {
        datavalue?: {
          value?:
            | string
            | number
            | { id?: string; time?: string; amount?: string };
        };
      };
    }>
  >;
  sitelinks?: Record<string, { title?: string }>;
}

export function instanceIdsOf(entity: WikidataEntity): string[] {
  return itemIds(entity, "P31");
}

export function looksLikeCompanyText(text: string): boolean {
  return COMPANY_HINT.test(text);
}

export function pickLocalized(
  record?: Record<string, { value?: string }>,
): string | undefined {
  if (!record) return undefined;
  for (const lang of LABEL_LANGS) {
    const value = record[lang]?.value?.trim();
    if (value) return value;
  }
  return Object.values(record).find((item) => item?.value?.trim())?.value;
}

export async function companyFactSignals(
  entity: WikidataEntity,
): Promise<PublicSignal[]> {
  const ceoIds = itemIds(entity, "P169");
  const hqIds = itemIds(entity, "P159");
  const parentIds = itemIds(entity, "P749");
  const toLabel = [...ceoIds, ...hqIds, ...parentIds];
  const labels = await entityLabels(toLabel);

  const lines: string[] = [];
  const description = pickLocalized(entity.descriptions);
  if (description) lines.push(description);
  if (itemIds(entity, "P17").includes(BOSNIA_QID)) {
    lines.push("Country: Bosnia and Herzegovina");
  }
  if (ceoIds[0] && labels[ceoIds[0]]) {
    lines.push(`Chief executive: ${labels[ceoIds[0]]}`);
  }
  const founded = timeValue(entity, "P571");
  if (founded) lines.push(`Founded: ${founded}`);
  const employees = quantityValue(entity, "P1128");
  if (employees) lines.push(`Employees: ${employees}`);
  if (hqIds[0] && labels[hqIds[0]]) {
    lines.push(`Headquarters: ${labels[hqIds[0]]}`);
  }
  if (parentIds[0] && labels[parentIds[0]]) {
    lines.push(`Parent organization: ${labels[parentIds[0]]}`);
  }
  const exchange = itemIds(entity, "P414");
  if (exchange.length > 0) {
    const exchangeLabels = await entityLabels(exchange);
    const named = exchange
      .map((id) => exchangeLabels[id])
      .filter(Boolean)
      .join(", ");
    if (named) lines.push(`Stock exchange: ${named}`);
  }

  if (lines.length === 0) return [];

  return [
    {
      id: `wd-${entity.id ?? "facts"}`,
      kind: "wikidata",
      title: `Company facts — ${pickLocalized(entity.labels) ?? "company"}`,
      url: entity.id
        ? `https://www.wikidata.org/wiki/${entity.id}`
        : undefined,
      snippet: lines.join(" "),
      origin: "live",
    },
  ];
}

export function isCompanyEntity(
  entity: WikidataEntity,
  description?: string,
): boolean {
  const instances = instanceIdsOf(entity);
  const inBosnia = itemIds(entity, "P17").includes(BOSNIA_QID);
  const text = [
    pickLocalized(entity.labels),
    description,
    pickLocalized(entity.descriptions),
  ]
    .filter(Boolean)
    .join(" ");

  if (
    instances.some((id) => EXCLUDE_INSTANCE_IDS.has(id)) &&
    !instances.some((id) => COMPANY_INSTANCE_IDS.has(id))
  ) {
    return false;
  }
  if (instances.some((id) => COMPANY_INSTANCE_IDS.has(id))) return true;
  if (inBosnia && instances.includes(ORGANIZATION_QID)) return true;
  if (inBosnia && looksLikeCompanyText(text)) return true;
  return looksLikeCompanyText(text);
}

export async function searchCompanyMatches(
  query: string,
): Promise<CompanyMatch[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const seen = new Set<string>();
  const matches: CompanyMatch[] = [];

  const push = (match: CompanyMatch | null) => {
    if (!match) return;
    const key = match.wikidataId || match.slug;
    if (seen.has(key) || seen.has(match.slug)) return;
    seen.add(key);
    seen.add(match.slug);
    matches.push(match);
  };

  for (const known of matchKnownBihEmployers(trimmed)) {
    push(known);
  }

  const [wiki, sparql, wikidata] = await Promise.all([
    searchBosnianWikipedia(trimmed),
    searchBosniaSparql(trimmed),
    searchWikidataHits(trimmed),
  ]);

  const hitIds = [
    ...wiki.map((item) => item.wikidataId).filter(Boolean),
    ...sparql.map((hit) => hit.id),
    ...wikidata.map((hit) => hit.id),
  ] as string[];
  const entities = await wikidataEntities([...new Set(hitIds)].slice(0, 20));

  for (const match of wiki) {
    const entity = match.wikidataId ? entities[match.wikidataId] : undefined;
    if (entity && !isCompanyEntity(entity, match.hint)) continue;
    push(
      entity
        ? toMatchFromEntity(
            entity,
            {
              id: match.wikidataId ?? match.slug,
              label: match.name,
              description: match.hint,
            },
            trimmed,
          )
        : match,
    );
  }

  for (const hit of [...sparql, ...wikidata]) {
    const entity = entities[hit.id];
    const accepted = entity
      ? isCompanyEntity(entity, hit.description)
      : looksLikeCompanyText(`${hit.label ?? ""} ${hit.description ?? ""}`);
    if (!accepted) continue;
    push(toMatchFromEntity(entity, hit, trimmed));
  }

  if (matches.length < 3) {
    const english = await wikidataSearch(trimmed, "en");
    const extra = await wikidataEntities(
      english.map((hit) => hit.id).slice(0, 8),
    );
    for (const hit of english) {
      const entity = extra[hit.id];
      if (!entity || !isCompanyEntity(entity, hit.description)) continue;
      push(toMatchFromEntity(entity, hit, trimmed));
    }
  }

  return rankMatches(matches, trimmed).slice(0, 8);
}

export async function resolveCompanyPage(
  name: string,
): Promise<CompanyMatch | null> {
  const matches = await searchCompanyMatches(name);
  return matches[0] ?? null;
}

async function searchWikidataHits(query: string): Promise<SearchEntity[]> {
  const batches = await Promise.all(
    SEARCH_LANGS.map((lang) => wikidataSearch(query, lang)),
  );
  const seen = new Set<string>();
  const hits: SearchEntity[] = [];
  for (const hit of batches.flat()) {
    if (seen.has(hit.id)) continue;
    seen.add(hit.id);
    hits.push(hit);
  }
  return hits;
}

async function wikidataSearch(
  query: string,
  language: string,
): Promise<SearchEntity[]> {
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.searchParams.set("action", "wbsearchentities");
  url.searchParams.set("search", query);
  url.searchParams.set("language", language);
  url.searchParams.set("uselang", language);
  url.searchParams.set("type", "item");
  url.searchParams.set("limit", "8");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Accept-Language": "bs-BA,bs;q=0.9,hr;q=0.8,sr;q=0.7",
      "User-Agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return [];
  const data = (await response.json()) as { search?: SearchEntity[] };
  return data.search ?? [];
}

async function searchBosniaSparql(query: string): Promise<SearchEntity[]> {
  const needle = query
    .replace(/[^\p{L}\p{N} .:&+-]/gu, "")
    .trim()
    .slice(0, 80);
  if (needle.length < 2) return [];

  const sparql = `SELECT DISTINCT ?item ?itemLabel ?itemDescription WHERE {
  ?item wdt:P17 wd:${BOSNIA_QID} .
  ?item wdt:P31/wdt:P279* wd:${ORGANIZATION_QID} .
  ?item rdfs:label ?label .
  FILTER(CONTAINS(LCASE(?label), LCASE("${needle.replace(/"/g, "")}")))
  SERVICE wikibase:label { bd:serviceParam wikibase:language "bs,hr,sr,sh,en". }
} LIMIT 8`;

  const url = new URL("https://query.wikidata.org/sparql");
  url.searchParams.set("format", "json");
  url.searchParams.set("query", sparql);

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/sparql-results+json",
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    const data = (await response.json()) as {
      results?: {
        bindings?: Array<{
          item?: { value?: string };
          itemLabel?: { value?: string };
          itemDescription?: { value?: string };
        }>;
      };
    };
    return (data.results?.bindings ?? []).flatMap((row) => {
      const uri = row.item?.value ?? "";
      const id = uri.split("/").pop() ?? "";
      if (!id.startsWith("Q")) return [];
      return [
        {
          id,
          label: row.itemLabel?.value,
          description: row.itemDescription?.value,
        },
      ];
    });
  } catch {
    return [];
  }
}

async function searchBosnianWikipedia(query: string): Promise<CompanyMatch[]> {
  const langs = ["bs", "hr", "sr"] as const;
  const batches = await Promise.all(
    langs.map(async (lang) => {
      const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
      url.searchParams.set("action", "query");
      url.searchParams.set("generator", "search");
      url.searchParams.set("gsrsearch", query);
      url.searchParams.set("gsrlimit", "8");
      url.searchParams.set("prop", "pageprops|description|info");
      url.searchParams.set("ppprop", "wikibase_item");
      url.searchParams.set("inprop", "url");
      url.searchParams.set("format", "json");
      url.searchParams.set("origin", "*");
      try {
        const response = await fetch(url, {
          headers: { Accept: "application/json", "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) return [];
        const data = (await response.json()) as {
          query?: {
            pages?: Record<
              string,
              {
                title?: string;
                description?: string;
                pageprops?: { wikibase_item?: string };
              }
            >;
          };
        };
        return Object.values(data.query?.pages ?? {}).flatMap((page) => {
          const title = page.title ?? query;
          const description = page.description ?? "";
          if (isNonCompanyPage(`${title} ${description}`)) return [];
          const close =
            title.toLowerCase().includes(query.toLowerCase()) ||
            query.toLowerCase().includes(title.toLowerCase());
          if (!close && !looksLikeCompanyText(`${title} ${description}`)) {
            return [];
          }
          const slug = slugify(title);
          if (!slug) return [];
          return [
            {
              slug,
              name: title,
              hint: description || `Wikipedia (${lang})`,
              wikipediaTitle: title,
              wikipediaLang: lang,
              wikidataId: page.pageprops?.wikibase_item,
            } satisfies CompanyMatch,
          ];
        });
      } catch {
        return [];
      }
    }),
  );
  return batches.flat();
}

const NON_COMPANY_PAGE =
  /op[cć]ina|naselje|rijeka|planina|stadion|turnir|tenis|osoba|prezime|filozof|politic|jezero/i;

function isNonCompanyPage(text: string) {
  return NON_COMPANY_PAGE.test(text) && !looksLikeCompanyText(text);
}

function rankMatches(matches: CompanyMatch[], query: string): CompanyMatch[] {
  const needle = query.toLowerCase();
  return [...matches].sort(
    (a, b) => scoreMatch(b, needle) - scoreMatch(a, needle),
  );
}

function scoreMatch(match: CompanyMatch, needle: string): number {
  let score = 0;
  const name = match.name.toLowerCase();
  if (name === needle) score += 100;
  if (name.includes(needle) || needle.includes(name)) score += 40;
  if (match.wikipediaLang === "bs") score += 35;
  if (match.wikipediaLang === "hr" || match.wikipediaLang === "sr") score += 15;
  const hint = match.hint.toLowerCase();
  if (
    hint.includes("bosan") ||
    hint.includes("bih") ||
    hint.includes("hercegov")
  ) {
    score += 30;
  }
  if (looksLikeCompanyText(match.hint)) score += 10;
  return score;
}

function toMatchFromEntity(
  entity: WikidataEntity | undefined,
  hit: SearchEntity,
  fallbackName: string,
): CompanyMatch | null {
  const name =
    pickLocalized(entity?.labels) || hit.label || fallbackName;
  const wiki = pickWiki(entity);
  const slug = slugify(wiki?.title || name);
  if (!slug) return null;
  return {
    slug,
    name,
    hint:
      hit.description ||
      pickLocalized(entity?.descriptions) ||
      "Company",
    wikipediaTitle: wiki?.title,
    wikipediaLang: wiki?.lang,
    wikidataId: hit.id,
  };
}

function pickWiki(
  entity?: WikidataEntity,
): { title: string; lang: string } | undefined {
  if (!entity?.sitelinks) return undefined;
  for (const { site, lang } of WIKI_SITES) {
    const title = entity.sitelinks[site]?.title;
    if (title) return { title, lang };
  }
  return undefined;
}

async function wikidataEntities(
  ids: string[],
): Promise<Record<string, WikidataEntity>> {
  if (ids.length === 0) return {};
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.searchParams.set("action", "wbgetentities");
  url.searchParams.set("ids", ids.join("|"));
  url.searchParams.set("props", "labels|descriptions|claims|sitelinks");
  url.searchParams.set("languages", LABEL_LANGS.join("|"));
  url.searchParams.set(
    "sitefilter",
    WIKI_SITES.map((item) => item.site).join("|"),
  );
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) return {};
  const data = (await response.json()) as {
    entities?: Record<string, WikidataEntity>;
  };
  return data.entities ?? {};
}

function itemIds(entity: WikidataEntity, prop: string): string[] {
  return (entity.claims?.[prop] ?? [])
    .map((claim) => {
      const value = claim.mainsnak?.datavalue?.value;
      if (value && typeof value === "object" && "id" in value && value.id) {
        return value.id;
      }
      return undefined;
    })
    .filter((id): id is string => Boolean(id));
}

function timeValue(entity: WikidataEntity, prop: string): string | undefined {
  const value = entity.claims?.[prop]?.[0]?.mainsnak?.datavalue?.value;
  if (
    value &&
    typeof value === "object" &&
    "time" in value &&
    typeof value.time === "string"
  ) {
    return value.time.replace(/^\+/, "").slice(0, 10);
  }
  return undefined;
}

function quantityValue(
  entity: WikidataEntity,
  prop: string,
): string | undefined {
  const value = entity.claims?.[prop]?.[0]?.mainsnak?.datavalue?.value;
  if (
    value &&
    typeof value === "object" &&
    "amount" in value &&
    typeof value.amount === "string"
  ) {
    return value.amount.replace(/^\+/, "");
  }
  return undefined;
}

async function entityLabels(ids: string[]): Promise<Record<string, string>> {
  const uniqueIds = [...new Set(ids)];
  if (uniqueIds.length === 0) return {};
  const entities = await wikidataEntities(uniqueIds);
  const labels: Record<string, string> = {};
  for (const id of uniqueIds) {
    const label = pickLocalized(entities[id]?.labels);
    if (label) labels[id] = label;
  }
  return labels;
}

export async function fetchFactsForId(id: string): Promise<PublicSignal[]> {
  const entities = await wikidataEntities([id]);
  const entity = entities[id];
  if (!entity) return [];
  return companyFactSignals(entity);
}
