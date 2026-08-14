import { afterEach, describe, expect, it, vi } from "vitest";
import { requestGeminiBriefing, SynthesisError } from "@/lib/synthesis/gemini";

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
