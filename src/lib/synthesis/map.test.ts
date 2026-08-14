import { describe, expect, it } from "vitest";
import { toCompanyBriefing } from "@/lib/synthesis/map";
import type { PublicSignal } from "@/lib/types";

const wiki: PublicSignal = {
  id: "wiki-acme",
  kind: "wikipedia",
  title: "Wikipedia — Acme",
  snippet: "Acme makes anvils.",
  origin: "live",
};

const forum: PublicSignal = {
  id: "reddit-acme",
  kind: "forum",
  title: "Reddit — Acme",
  snippet: "Acme pays a solid plata but hours are long.",
  origin: "live",
};

describe("toCompanyBriefing", () => {
  it("drops source ids that were not in the gathered signals", () => {
    const briefing = toCompanyBriefing({
      slug: "acme",
      name: "Acme",
      signals: [forum],
      origin: "live",
      model: {
        headline: "Thin public talk",
        synthesizedSummary: "One forum comment mentions pay.",
        overallConfidence: "low",
        themes: [
          {
            id: "culture",
            summary: "No workplace culture evidence.",
            confidence: "unknown",
            supported: [],
            thin: [],
            unknown: ["Culture not in sources"],
            sourceIds: ["reddit-acme", "fake-glassdoor"],
          },
        ],
        gaps: ["No employer reviews"],
      },
    });

    const culture = briefing.themes.find((theme) => theme.id === "culture");
    expect(culture?.sources.map((source) => source.id)).toEqual(["reddit-acme"]);
    expect(briefing.themes.map((theme) => theme.id)).toEqual([
      "compensation",
      "culture",
      "work-life",
      "growth",
      "leadership",
      "stability",
    ]);
    expect(briefing.synthesisStatus).toBe("ok");
  });

  it("does not keep sharp/high confidence when sources are 0 or 1", () => {
    const briefing = toCompanyBriefing({
      slug: "acme",
      name: "Acme",
      signals: [wiki, forum],
      origin: "live",
      model: {
        headline: "A well known employer",
        synthesizedSummary: "Wikipedia and one comment are enough.",
        overallConfidence: "high",
        themes: [
          {
            id: "compensation",
            summary: "Pay is competitive.",
            confidence: "high",
            supported: ["Pays well"],
            thin: [],
            unknown: [],
            sourceIds: ["reddit-acme"],
          },
          {
            id: "culture",
            summary: "Established firm.",
            confidence: "high",
            supported: ["Described on Wikipedia"],
            thin: [],
            unknown: [],
            sourceIds: ["wiki-acme"],
          },
        ],
        gaps: [],
      },
    });

    expect(briefing.overallConfidence).toBe("low");
    expect(briefing.sourceCount).toBeLessThan(3);
    expect(
      briefing.themes.find((theme) => theme.id === "compensation")?.confidence,
    ).toBe("low");
    expect(
      briefing.themes.find((theme) => theme.id === "culture")?.confidence,
    ).toBe("unknown");
  });

  it("puts unofficial pay quotes in the theme and overall summaries", () => {
    const briefing = toCompanyBriefing({
      slug: "acme",
      name: "Acme",
      signals: [wiki, forum],
      origin: "live",
      model: {
        headline: "A manufacturer",
        synthesizedSummary: "Wikipedia describes an anvil company.",
        overallConfidence: "unknown",
        themes: [
          {
            id: "compensation",
            summary: "No official salary data.",
            confidence: "unknown",
            supported: [],
            thin: [],
            unknown: ["No official compensation source"],
            sourceIds: [],
          },
        ],
        gaps: [],
      },
    });

    const compensation = briefing.themes.find(
      (theme) => theme.id === "compensation",
    );
    expect(compensation?.summary).toContain("solid plata");
    expect(compensation?.summary).not.toMatch(/mentions this, but it is unofficial/i);
    expect(compensation?.thin.some((item) => item.includes("solid plata"))).toBe(
      true,
    );
    expect(briefing.synthesizedSummary).toContain("solid plata");
  });
});
