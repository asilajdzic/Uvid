import { describe, expect, it } from "vitest";
import {
  hostOf,
  parseDuckDuckGoHtml,
  unwrapDuckUrl,
} from "@/lib/signals/bih";
import {
  bihSearchQueries,
  isWorkplaceRelevant,
} from "@/lib/signals/relevance";

describe("bihSearchQueries", () => {
  it("uses Bosnian work-experience and pay phrases", () => {
    const queries = bihSearchQueries("BH Telecom");
    expect(queries.some((query) => query.includes("iskustva rada"))).toBe(true);
    expect(queries.some((query) => query.includes("site:plata.ba"))).toBe(true);
    expect(queries.some((query) => query.includes("site:posao.ba"))).toBe(true);
    expect(queries.some((query) => query === `"BH Telecom" plata`)).toBe(true);
    expect(queries).toHaveLength(4);
  });
});

describe("isWorkplaceRelevant", () => {
  it("keeps Bosnian pay and experience threads", () => {
    expect(
      isWorkplaceRelevant(
        "BH Telecom",
        "BH Telecom iskustva rada i plata u Sarajevu",
      ),
    ).toBe(true);
  });

  it("keeps Bosnian hours and leave wording", () => {
    expect(
      isWorkplaceRelevant(
        "Bosnalijek",
        "U Bosnalijek imaju 20 dana godišnjeg odmora i 8 sati rada",
      ),
    ).toBe(true);
  });

  it("keeps English pay threads", () => {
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

describe("DuckDuckGo parsing", () => {
  it("unwraps redirect links", () => {
    expect(
      unwrapDuckUrl(
        "https://duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.plata.ba%2Fpage",
      ),
    ).toBe("https://www.plata.ba/page");
  });

  it("reads result titles and urls", () => {
    const html = `
      <a class="result__a" href="https://www.plata.ba/en/salaryinfo/it">
        BH Telecom plata
      </a>
      <a class="result__snippet">Anketa o platama za inženjere.</a>
    `;
    const hits = parseDuckDuckGoHtml(html);
    expect(hits[0]?.url).toContain("plata.ba");
    expect(hits[0]?.title).toContain("BH Telecom");
  });

  it("reads host names", () => {
    expect(hostOf("https://www.posao.ba/firma/acme")).toBe("posao.ba");
  });
});
