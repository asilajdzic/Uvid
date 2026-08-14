import { describe, expect, it } from "vitest";
import { unknownBriefing } from "@/lib/synthesis/fallback";

describe("unknownBriefing", () => {
  it("never invents high confidence or supported claims", () => {
    const briefing = unknownBriefing({
      slug: "acme",
      name: "Acme",
      reason: "GEMINI_API_KEY is not configured",
    });

    expect(briefing.overallConfidence).toBe("unknown");
    expect(briefing.fallbackReason).not.toMatch(/GEMINI|API_KEY|configured/i);
    expect(briefing.gaps.every((gap) => !/GEMINI|API_KEY/i.test(gap))).toBe(
      true,
    );
    expect(briefing.synthesisStatus).toBe("fallback");
    expect(briefing.themes.length).toBe(6);
    expect(briefing.themes.every((theme) => theme.confidence === "unknown")).toBe(
      true,
    );
    expect(briefing.themes.every((theme) => theme.supported.length === 0)).toBe(
      true,
    );
    expect(briefing.themes.map((theme) => theme.id).slice(0, 3)).toEqual([
      "compensation",
      "culture",
      "work-life",
    ]);
  });
});
