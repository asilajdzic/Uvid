import { describe, expect, it } from "vitest";
import {
  isCompanyEntity,
  looksLikeCompanyText,
} from "@/lib/signals/companies";

describe("isCompanyEntity", () => {
  it("accepts a public company", () => {
    expect(
      isCompanyEntity({
        claims: {
          P31: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q891723" } },
              },
            },
          ],
        },
      }),
    ).toBe(true);
  });

  it("accepts a Bosnian business with a local description", () => {
    expect(
      isCompanyEntity(
        {
          labels: { bs: { value: "Bosnalijek" } },
          descriptions: {
            bs: { value: "bosanskohercegovačka farmaceutska kompanija" },
          },
          claims: {
            P31: [
              {
                mainsnak: {
                  datavalue: { value: { id: "Q4830453" } },
                },
              },
            ],
            P17: [
              {
                mainsnak: {
                  datavalue: { value: { id: "Q225" } },
                },
              },
            ],
          },
        },
        "bosanskohercegovačka farmaceutska kompanija",
      ),
    ).toBe(true);
  });

  it("accepts a Bosnian organization that is not typed as a Western company", () => {
    expect(
      isCompanyEntity({
        labels: { bs: { value: "Javno preduzeće" } },
        claims: {
          P31: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q43229" } },
              },
            },
          ],
          P17: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q225" } },
              },
            },
          ],
        },
      }),
    ).toBe(true);
  });

  it("rejects buildings", () => {
    expect(
      isCompanyEntity({
        labels: { en: { value: "Apple Park" } },
        claims: {
          P31: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q41176" } },
              },
            },
          ],
        },
      }),
    ).toBe(false);
  });

  it("rejects people", () => {
    expect(
      isCompanyEntity({
        claims: {
          P31: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q5" } },
              },
            },
          ],
        },
      }),
    ).toBe(false);
  });
});

describe("looksLikeCompanyText", () => {
  it("recognizes Bosnian company wording", () => {
    expect(
      looksLikeCompanyText(
        "bosanskohercegovačka telekomunikacijska kompanija",
      ),
    ).toBe(true);
    expect(looksLikeCompanyText("društvo za proizvodnju d.o.o.")).toBe(true);
  });

  it("rejects unrelated pages", () => {
    expect(looksLikeCompanyText("tennis tournament in Sarajevo")).toBe(false);
  });
});

describe("isCompanyEntity", () => {
  it("accepts a public company", () => {
    expect(
      isCompanyEntity({
        claims: {
          P31: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q891723" } },
              },
            },
          ],
        },
      }),
    ).toBe(true);
  });

  it("rejects buildings", () => {
    expect(
      isCompanyEntity({
        labels: { en: { value: "Apple Park" } },
        claims: {
          P31: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q41176" } },
              },
            },
          ],
        },
      }),
    ).toBe(false);
  });

  it("rejects people", () => {
    expect(
      isCompanyEntity({
        claims: {
          P31: [
            {
              mainsnak: {
                datavalue: { value: { id: "Q5" } },
              },
            },
          ],
        },
      }),
    ).toBe(false);
  });
});
