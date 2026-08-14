import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlaceholderPage } from "@/components/placeholder-page";

describe("PlaceholderPage", () => {
  it("renders title and description without a placeholder kicker", () => {
    render(
      <PlaceholderPage eyebrow="About" title="About Uvid" description="For job seekers.">
        <p>Extra</p>
      </PlaceholderPage>,
    );
    expect(screen.getByRole("heading", { name: "About Uvid" })).toBeInTheDocument();
    expect(screen.getByText("For job seekers.")).toBeInTheDocument();
    expect(screen.queryByText("Placeholder")).not.toBeInTheDocument();
  });
});
