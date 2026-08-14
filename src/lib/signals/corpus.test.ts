import { describe, expect, it } from "vitest";
import { findCorpusCompany } from "@/lib/signals/corpus";
import { slugify } from "@/lib/slug";

describe("corpus + slug", () => {
  it("finds the Northwind demo company", () => {
    const hit = findCorpusCompany("Northwind Labs");
    expect(hit?.slug).toBe("northwind-labs");
    expect(hit?.signals.length).toBeGreaterThan(0);
    expect(hit?.signals.every((signal) => signal.origin === "corpus")).toBe(
      true,
    );
  });

  it("slugifies company names consistently", () => {
    expect(slugify("Northwind Labs")).toBe("northwind-labs");
    expect(slugify("Sarajevska pivara")).toBe("sarajevska-pivara");
    expect(slugify("Čelik")).toBe("celik");
  });
});
