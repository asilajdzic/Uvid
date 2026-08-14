import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SynthesisStatusBanner } from "@/components/synthesis-status";
import type { CompanyBriefing } from "@/lib/types";

function briefing(
  overrides: Partial<CompanyBriefing> = {},
): CompanyBriefing {
  return {
    slug: "acme",
    name: "Acme",
    headline: "Thin trail",
    synthesizedSummary: "Unknown on purpose.",
    overallConfidence: "unknown",
    sourceCount: 0,
    themes: [],
    gaps: [],
    signalOrigin: "none",
    synthesisStatus: "ok",
    ...overrides,
  };
}

describe("SynthesisStatusBanner", () => {
  it("hides internal Gemini errors on fallback", () => {
    render(
      <SynthesisStatusBanner
        briefing={briefing({
          synthesisStatus: "fallback",
          fallbackReason: "GEMINI_API_KEY is not configured",
        })}
      />,
    );
    expect(screen.getByText(/unknown on purpose/i)).toBeInTheDocument();
    expect(screen.queryByText(/GEMINI_API_KEY/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Why?" })).toBeInTheDocument();
  });

  it("names public sources on a successful briefing", () => {
    render(
      <SynthesisStatusBanner
        briefing={briefing({
          synthesisStatus: "ok",
          signalOrigin: "live",
          lastUpdated: "2026-08-14",
        })}
      />,
    );
    expect(screen.getByText(/Sources: Public pages/)).toBeInTheDocument();
  });
});
