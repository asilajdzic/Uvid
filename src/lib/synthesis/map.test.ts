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

describe("toCompanyBriefing", () => {
  it("drops source ids that were not in the gathered signals", () => {
    const briefing = toCompanyBriefing({
      slug: "acme",
      name: "Acme",
      signals: [wiki],
      origin: "live",
      model: {
        headline: "Public encyclopedia stub only",
        synthesizedSummary: "Wikipedia describes the product, not the workplace.",
        overallConfidence: "low",
        themes: [
          {
            id: "culture",
            summary: "No workplace culture evidence.",
            confidence: "unknown",
            supported: [],
            thin: [],
            unknown: ["Culture not in sources"],
            sourceIds: ["wiki-acme", "fake-glassdoor"],
          },
        ],
        gaps: ["No employer reviews"],
      },
    });

    const culture = briefing.themes.find((theme) => theme.id === "culture");
    expect(culture?.sources.map((source) => source.id)).toEqual(["wiki-acme"]);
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
});
