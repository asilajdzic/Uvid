import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tabs } from "./Tabs";

describe("Tabs", () => {
  it("activates the next tab with the right arrow", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        label="Evidence"
        items={[
          { id: "supported", label: "Supported", panel: <p>Solid claim</p> },
          { id: "thin", label: "Thin", panel: <p>Anecdote</p> },
        ]}
      />,
    );
    expect(screen.getByText("Solid claim")).toBeInTheDocument();
    const selected = screen.getByRole("tab", { name: "Supported" });
    selected.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Thin" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Anecdote")).toBeInTheDocument();
  });
});
