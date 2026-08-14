import { describe, expect, it } from "vitest";
import { routeSignalToThemes } from "@/lib/synthesis/theme-routing";
import { toCompanyBriefing } from "@/lib/synthesis/map";
import type { PublicSignal } from "@/lib/types";

describe("routeSignalToThemes", () => {
  it("sends unofficial pay talk to compensation, not only culture", () => {
    expect(
      routeSignalToThemes({
        id: "reddit-1",
        kind: "forum",
        title: "Reddit r/bih",
        snippet:
          "U Bosnalijek se može zaraditi solidna plata kao farmaceut.",
        origin: "live",
      }),
    ).toContain("compensation");
  });

  it("sends BAM/maraka mentions to compensation", () => {
    expect(
      routeSignalToThemes({
        id: "reddit-m",
        kind: "forum",
        title: "Reddit r/bih",
        snippet: "Bosnalijek 1500 maraka.",
        origin: "live",
      }),
    ).toContain("compensation");
  });

  it("sends hours and leave talk to work-life", () => {
    expect(
      routeSignalToThemes({
        id: "reddit-2",
        kind: "forum",
        title: "Reddit r/bih",
        snippet: "U firmi imaju 20 dana godišnjeg odmora i 8 sati rada.",
        origin: "live",
      }),
    ).toContain("work-life");
  });

  it("does not route encyclopedia stubs to pay", () => {
    expect(
      routeSignalToThemes({
        id: "wiki-1",
        kind: "wikipedia",
        title: "Wikipedia",
        snippet: "Bosnalijek is a pharmaceutical company in Sarajevo.",
        origin: "live",
      }),
    ).toEqual([]);
  });
});

describe("toCompanyBriefing unofficial attach", () => {
  it("attaches Reddit pay comments to compensation even if the model ignored them", () => {
    const reddit: PublicSignal = {
      id: "reddit-c-0",
      kind: "forum",
      title: "Reddit r/bih — farmaceutski fakultet",
      snippet:
        "Jedino u Bosni gdje se može zaraditi solidna plata kao farmaceut je predstavništvo, Bosnalijek je opcija.",
      origin: "live",
    };
    const wiki: PublicSignal = {
      id: "wiki-1",
      kind: "wikipedia",
      title: "Wikipedia — Bosnalijek",
      snippet: "Farmaceutska kompanija iz Sarajeva.",
      origin: "live",
    };

    const briefing = toCompanyBriefing({
      slug: "bosnalijek",
      name: "Bosnalijek",
      signals: [wiki, reddit],
      origin: "live",
      model: {
        headline: "Encyclopedia only",
        synthesizedSummary: "Wikipedia describes the company.",
        overallConfidence: "low",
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
          {
            id: "culture",
            summary: "Company exists.",
            confidence: "low",
            supported: [],
            thin: ["Described as a pharmaceutical firm"],
            unknown: [],
            sourceIds: ["wiki-1"],
          },
        ],
        gaps: [],
      },
    });

    const compensation = briefing.themes.find(
      (theme) => theme.id === "compensation",
    );
    expect(compensation?.sourceCount).toBeGreaterThan(0);
    expect(compensation?.confidence).toBe("low");
    expect(compensation?.sources.some((source) => source.id === "reddit-c-0")).toBe(
      true,
    );
    expect(compensation?.summary).toContain("solidna plata");
    expect(compensation?.summary).not.toMatch(/not a salary survey/i);
    expect(briefing.synthesizedSummary).toContain("solidna plata");
  });
});
