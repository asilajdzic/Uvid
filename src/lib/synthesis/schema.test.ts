import { describe, expect, it } from "vitest";
import { modelBriefingSchema } from "@/lib/synthesis/schema";

describe("modelBriefingSchema", () => {
  it("accepts a sparse honest briefing", () => {
    const parsed = modelBriefingSchema.safeParse({
      headline: "Thin public trail",
      synthesizedSummary: "Only a Wikipedia stub exists.",
      overallConfidence: "low",
      themes: [
        {
          id: "culture",
          summary: "Not described in sources.",
          confidence: "unknown",
          supported: [],
          thin: [],
          unknown: ["No culture reporting"],
          sourceIds: ["wiki-acme"],
        },
      ],
      gaps: ["No compensation data"],
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invented confidence values", () => {
    const parsed = modelBriefingSchema.safeParse({
      headline: "Great place",
      synthesizedSummary: "Everyone loves it.",
      overallConfidence: "4.2",
      themes: [],
      gaps: [],
    });
    expect(parsed.success).toBe(false);
  });
});
