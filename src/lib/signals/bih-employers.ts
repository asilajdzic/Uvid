import { slugify } from "@/lib/slug";
import type { CompanyMatch } from "@/lib/signals/companies";

interface KnownEmployer {
  name: string;
  aliases: string[];
  hint: string;
}

/** Well-known BiH employers so search works even when Wikidata is thin. */
const KNOWN_BIH_EMPLOYERS: KnownEmployer[] = [
  {
    name: "BH Telecom",
    aliases: ["bhtelecom", "bh telekom", "bh telecom d.d."],
    hint: "Bosanskohercegovačka telekomunikacijska kompanija",
  },
  {
    name: "HT Eronet",
    aliases: ["eronet", "hrvatski telekom mostar", "ht mostar"],
    hint: "Telekom operater u Federaciji BiH",
  },
  {
    name: "m:tel",
    aliases: ["mtel", "m tel", "telekom srpske"],
    hint: "Telekom operater u Republici Srpskoj",
  },
  {
    name: "Telemach",
    aliases: ["telemach bh", "telemach bosna"],
    hint: "Kablovski i internet operater u BiH",
  },
  {
    name: "Bosnalijek",
    aliases: ["bosnalijek d.d."],
    hint: "Bosanskohercegovačka farmaceutska kompanija",
  },
  {
    name: "Bingo",
    aliases: ["bingo tuzla", "bingo d.o.o."],
    hint: "Lanac trgovina u BiH",
  },
  {
    name: "Sarajevska pivara",
    aliases: ["sarajevsko", "sarajevska pivovara"],
    hint: "Pivara u Sarajevu",
  },
  {
    name: "Prevent Group",
    aliases: ["prevent", "prevent visoko"],
    hint: "Proizvodna grupacija iz BiH",
  },
  {
    name: "Authority Partners",
    aliases: ["authority", "authoritypartners"],
    hint: "IT kompanija iz Sarajeva",
  },
  {
    name: "AtlantBH",
    aliases: ["atlant", "atlant bh"],
    hint: "IT kompanija iz Sarajeva",
  },
  {
    name: "Mistral",
    aliases: ["mistral technologies", "mistral ai"],
    hint: "IT kompanija iz Sarajeva",
  },
  {
    name: "Klika",
    aliases: ["klika d.o.o."],
    hint: "IT kompanija iz Sarajeva",
  },
  {
    name: "Softhouse",
    aliases: ["soft house"],
    hint: "IT kompanija iz Banje Luke",
  },
  {
    name: "Raiffeisen Bank",
    aliases: ["raiffeisen", "raiffeisen banka"],
    hint: "Banka u BiH",
  },
  {
    name: "UniCredit Bank",
    aliases: ["unicredit", "unicredit banka"],
    hint: "Banka u BiH",
  },
  {
    name: "Sparkasse Bank",
    aliases: ["sparkasse", "sparkasse banka"],
    hint: "Banka u BiH",
  },
  {
    name: "ASA Banka",
    aliases: ["asa bank", "asa banka d.d."],
    hint: "Banka u BiH",
  },
  {
    name: "NLB Banka",
    aliases: ["nlb", "nlb banka banja luka", "nlb tuzlanska"],
    hint: "Banka u BiH",
  },
  {
    name: "Elektroprivreda BiH",
    aliases: ["epbih", "elektroprivreda bosne", "elektroprivreda"],
    hint: "Javno preduzeće za električnu energiju",
  },
  {
    name: "BH Pošta",
    aliases: ["bh posta", "pošte bih", "bhposta"],
    hint: "Poštanski operator u FBiH",
  },
  {
    name: "Dnevni Avaz",
    aliases: ["avaz"],
    hint: "Izdavačka kuća iz Sarajeva",
  },
  {
    name: "Klix",
    aliases: ["klix.ba", "intersoft"],
    hint: "Medijski portal iz Sarajeva",
  },
  {
    name: "Logosoft",
    aliases: ["logo soft"],
    hint: "IT i telekom kompanija iz Sarajeva",
  },
  {
    name: "Addiko Bank",
    aliases: ["addiko"],
    hint: "Banka u BiH",
  },
];

export function matchKnownBihEmployers(query: string): CompanyMatch[] {
  const needle = normalize(query);
  if (needle.length < 2) return [];

  return KNOWN_BIH_EMPLOYERS.filter((employer) => {
    const names = [employer.name, ...employer.aliases].map(normalize);
    return names.some((name) => {
      if (name === needle) return true;
      if (name.startsWith(`${needle} `) || needle.startsWith(`${name} `)) {
        return true;
      }
      if (name.startsWith(needle) && needle.length >= 3) return true;
      return needle.length >= 4 && name.includes(needle);
    });
  }).map((employer) => ({
    slug: slugify(employer.name),
    name: employer.name,
    hint: employer.hint,
    wikipediaLang: "bs",
  }));
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
