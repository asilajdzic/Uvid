import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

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

describe("SiteHeader", () => {
  it("exposes primary navigation without playground or health", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute(
      "href",
      "/search",
    );
    expect(screen.queryByRole("link", { name: "Playground" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Health" })).not.toBeInTheDocument();
  });
});

describe("SiteFooter", () => {
  it("states the product promise", () => {
    render(<SiteFooter />);
    expect(
      screen.getByText(/judge pay, culture, and hours/i),
    ).toBeInTheDocument();
  });
});
