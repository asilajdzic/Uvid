import { describe, expect, it } from "vitest";
import { isWorkplaceRelevant } from "@/lib/signals/workplace";

describe("isWorkplaceRelevant", () => {
  it("keeps threads about pay or culture at that company", () => {
    expect(
      isWorkplaceRelevant(
        "Google",
        "Google salary bands and work life balance for SWE",
      ),
    ).toBe(true);
  });

  it("drops unrelated pages that only share the name", () => {
    expect(
      isWorkplaceRelevant("Google", "Google Pixel camera review"),
    ).toBe(false);
  });
});
