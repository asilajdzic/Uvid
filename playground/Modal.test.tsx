import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Modal } from "./Modal";

describe("Modal", () => {
  it("opens with a title, description, and focus trap extras", async () => {
    const user = userEvent.setup();
    render(
      <Modal title="Why this is unknown" triggerLabel="Why?">
        <p>Unknown is safer than a guess.</p>
      </Modal>,
    );

    await user.click(screen.getByRole("button", { name: "Why?" }));
    const dialog = screen.getByRole("dialog", { name: "Why this is unknown" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-describedby");
    expect(screen.getByText("Unknown is safer than a guess.")).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).not.toBe("hidden");
  });
});
