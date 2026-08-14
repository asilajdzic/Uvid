import { describe, expect, it } from "vitest";
import { clampConfidence, strongerConfidence } from "@/lib/confidence";

describe("clampConfidence", () => {
  it("never allows high confidence with 0 or 1 sources", () => {
    expect(clampConfidence("high", 0)).toBe("unknown");
    expect(clampConfidence("high", 1)).toBe("low");
    expect(clampConfidence("low", 0)).toBe("unknown");
  });

  it("keeps high only when several independent sources exist", () => {
    expect(clampConfidence("high", 2)).toBe("low");
    expect(clampConfidence("high", 3)).toBe("high");
    expect(clampConfidence("low", 4)).toBe("low");
  });
});

describe("strongerConfidence", () => {
  it("prefers high over low over unknown", () => {
    expect(strongerConfidence("unknown", "low")).toBe("low");
    expect(strongerConfidence("low", "high")).toBe("high");
  });
});
