import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ThemeInsightCard } from "@/components/theme-insight-card";
import type { ThemeInsight } from "@/lib/types";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const theme: ThemeInsight = {
  id: "compensation",
  title: "Compensation",
  summary: "Forum comments mention pay, not a survey.",
  confidence: "low",
  sourceCount: 2,
  sourceCapacity: 5,
  supported: [],
  thin: ["solidna plata"],
  unknown: [],
  sources: [],
};

describe("ThemeInsightCard", () => {
  it("links through to the theme page", () => {
    render(<ThemeInsightCard theme={theme} companySlug="bosnalijek" />);
    expect(screen.getByText("Thin evidence")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open theme" })).toHaveAttribute(
      "href",
      "/company/bosnalijek/themes/compensation",
    );
  });

  it("shows the pay quote on the briefing card", () => {
    render(<ThemeInsightCard theme={theme} companySlug="bosnalijek" />);
    expect(screen.getByText("solidna plata")).toBeInTheDocument();
    expect(screen.getByText("Thin")).toBeInTheDocument();
  });
});
