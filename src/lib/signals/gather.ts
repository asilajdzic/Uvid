import { findCorpusBySlug, findCorpusCompany } from "@/lib/signals/corpus";
import { fetchNewsSignals } from "@/lib/signals/news";
import { fetchWorkplaceSignals } from "@/lib/signals/workplace";
import { fetchWikipediaSummary } from "@/lib/signals/wikipedia";
import {
  fetchFactsForId,
  resolveCompanyPage,
  searchCompanyMatches,
} from "@/lib/signals/companies";
import { decodeSlug, slugify } from "@/lib/slug";
import type { PublicSignal, SignalOrigin } from "@/lib/types";

export interface GatheredSignals {
  name: string;
  slug: string;
  signals: PublicSignal[];
  origin: SignalOrigin;
}

export async function gatherSignals(input: {
  slug: string;
  nameHint?: string;
}): Promise<GatheredSignals> {
  const slug = slugify(input.slug);
  const corpus =
    findCorpusBySlug(slug) ?? findCorpusCompany(input.nameHint ?? slug);
  const typedName = input.nameHint?.trim() || corpus?.name || decodeSlug(slug);

  const encyclopedia: PublicSignal[] = [];
  let resolvedName = typedName;

  try {
    const company = await resolveCompanyPage(typedName);
    if (company) {
      resolvedName = company.name;
      const wikiTitle = company.wikipediaTitle || company.name;
      const summary =
        (await fetchWikipediaSummary(
          wikiTitle,
          company.wikipediaLang || "en",
        )) ||
        (company.wikipediaLang && company.wikipediaLang !== "en"
          ? await fetchWikipediaSummary(wikiTitle, "en")
          : null);
      if (summary) encyclopedia.push(summary);
      if (company.wikidataId) {
        const facts = await fetchFactsForId(company.wikidataId);
        encyclopedia.push(...facts);
      }
    } else {
      const summary =
        (await fetchWikipediaSummary(typedName, "bs")) ||
        (await fetchWikipediaSummary(typedName, "hr")) ||
        (await fetchWikipediaSummary(typedName, "en"));
      if (summary) encyclopedia.push(summary);
    }
  } catch {
    // Live lookup is optional; corpus still applies.
  }

  const [workplace, news] = await Promise.all([
    fetchWorkplaceSignals(resolvedName).catch(() => [] as PublicSignal[]),
    fetchNewsSignals(resolvedName).catch(() => [] as PublicSignal[]),
  ]);

  const live = [...workplace, ...news, ...encyclopedia];
  const corpusSignals = corpus?.signals ?? [];
  const signals = [...live, ...corpusSignals].slice(0, 22);

  return {
    name: corpus?.name || resolvedName,
    slug: corpus?.slug || slug,
    signals,
    origin: originOf(live.length, corpusSignals.length),
  };
}

export async function searchCompanies(query: string): Promise<
  Array<{ slug: string; name: string; hint: string }>
> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const matches: Array<{ slug: string; name: string; hint: string }> = [];
  const corpus = findCorpusCompany(trimmed);
  if (corpus) {
    matches.push({
      slug: corpus.slug,
      name: corpus.name,
      hint: "Example briefing",
    });
  }

  try {
    const companies = await searchCompanyMatches(trimmed);
    for (const company of companies) {
      if (matches.some((match) => match.slug === company.slug)) continue;
      matches.push({
        slug: company.slug,
        name: company.name,
        hint: company.hint,
      });
    }
  } catch {
    // Wikidata is optional.
  }

  const slug = slugify(trimmed);
  const named = matches.some(
    (match) => match.name.toLowerCase() === trimmed.toLowerCase(),
  );
  if (slug && !named) {
    matches.push({
      slug,
      name: trimmed,
      hint: "Open a briefing for this name",
    });
  }

  return matches;
}

function originOf(liveCount: number, corpusCount: number): SignalOrigin {
  if (liveCount > 0 && corpusCount > 0) return "mixed";
  if (liveCount > 0) return "live";
  if (corpusCount > 0) return "corpus";
  return "none";
}
