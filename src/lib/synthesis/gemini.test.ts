import { afterEach, describe, expect, it, vi } from "vitest";
import {
  freeTierModelPool,
  requestGeminiBriefing,
  SynthesisError,
} from "@/lib/synthesis/gemini";

describe("freeTierModelPool", () => {
  it("walks remaining-quota buckets and skips exhausted 20-RPD flash IDs", () => {
    expect(freeTierModelPool("auto")).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-3-flash",
      "gemini-2.5-flash-lite",
    ]);
  });

  it("puts a pinned model first but still keeps the other buckets", () => {
    expect(freeTierModelPool("gemini-3.6-flash")[0]).toBe("gemini-3.6-flash");
    expect(freeTierModelPool("gemini-3.6-flash")).toContain(
      "gemini-3.5-flash-lite",
    );
  });
});

describe("requestGeminiBriefing", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails closed when no API key is configured", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    await expect(
      requestGeminiBriefing({ companyName: "Acme", signals: [] }),
    ).rejects.toBeInstanceOf(SynthesisError);
  });
});
