import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Disclosure } from "./Disclosure";

describe("Disclosure", () => {
  it("toggles the panel with a button", async () => {
    const user = userEvent.setup();
    render(
      <Disclosure title="Sources">
        <p>A public snippet.</p>
      </Disclosure>,
    );
    const trigger = screen.getByRole("button", { name: /Sources/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("A public snippet.")).not.toBeInTheDocument();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("A public snippet.")).toBeInTheDocument();
  });
});
