import { describe, expect, it } from "vitest";
import { mapPullPushItems } from "@/lib/signals/reddit";

describe("mapPullPushItems", () => {
  it("keeps Bosnian comments about pay and hiring", () => {
    const signals = mapPullPushItems(
      "Bosnalijek",
      [
        {
          subreddit: "bih",
          permalink: "/r/bih/comments/abc/plata/xyz/",
          body: "U Bosnalijek se može zaraditi solidna plata kao farmaceut, ali je teško upasti.",
          created_utc: 1700000000,
        },
      ],
      "t",
    );
    expect(signals).toHaveLength(1);
    expect(signals[0]?.url).toContain("reddit.com/r/bih");
    expect(signals[0]?.snippet).toContain("plata");
  });

  it("keeps a short BAM salary mention without the word plata", () => {
    const signals = mapPullPushItems(
      "Bosnalijek",
      [
        {
          subreddit: "bih",
          permalink:
            "/r/bih/comments/1l8y34d/magistri_farmacije/mx8fxlt/",
          body: "Bosnalijek 1500 maraka. U JUAS ko upadne taj je i unuke osigurao.",
        },
      ],
      "t",
    );
    expect(signals).toHaveLength(1);
    expect(signals[0]?.snippet).toContain("1500 maraka");
  });

  it("drops product chatter that is not about working there", () => {
    const signals = mapPullPushItems(
      "Bosnalijek",
      [
        {
          subreddit: "bih",
          body: "Počeo sam Bosnalijek minoxidil koristiti za kosu, sprej bočica.",
        },
      ],
      "t",
    );
    expect(signals).toHaveLength(0);
  });
});
