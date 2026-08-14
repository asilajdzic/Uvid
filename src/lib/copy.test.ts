import { describe, expect, it } from "vitest";
import { userFacingFallbackReason } from "@/lib/copy";

describe("userFacingFallbackReason", () => {
  it("hides API key and model configuration errors", () => {
    expect(userFacingFallbackReason("GEMINI_API_KEY is not configured")).not.toMatch(
      /GEMINI|API_KEY/i,
    );
    expect(
      userFacingFallbackReason(
        'This Gemini model is not available for new API keys. Set GEMINI_MODEL to gemini-3.7-flash.',
      ),
    ).not.toMatch(/GEMINI_MODEL|gemini-3/);
  });

  it("keeps an honest empty-trail message", () => {
    expect(
      userFacingFallbackReason("No public snippets were found for this name."),
    ).toBe("No public snippets were found for this name.");
  });
});
