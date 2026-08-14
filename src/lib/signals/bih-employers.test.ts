import { describe, expect, it } from "vitest";
import { matchKnownBihEmployers } from "@/lib/signals/bih-employers";

describe("matchKnownBihEmployers", () => {
  it("finds a company from a Bosnian alias", () => {
    const hits = matchKnownBihEmployers("bh telekom");
    expect(hits.some((hit) => hit.name === "BH Telecom")).toBe(true);
    expect(hits[0]?.hint.toLowerCase()).toContain("bosan");
  });

  it("finds Bingo and Bosnalijek", () => {
    expect(matchKnownBihEmployers("Bingo")[0]?.name).toBe("Bingo");
    expect(matchKnownBihEmployers("Bosnalijek")[0]?.name).toBe("Bosnalijek");
  });

  it("does not match tiny unrelated needles", () => {
    expect(matchKnownBihEmployers("ai")).toHaveLength(0);
  });
});
