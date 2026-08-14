import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SearchForm } from "@/components/search-form";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("SearchForm", () => {
  it("has an accessible name and submits to search", async () => {
    const user = userEvent.setup();
    render(<SearchForm />);

    const input = screen.getByRole("textbox", {
      name: "Search for a company you might work at",
    });
    await user.type(input, "Bosnalijek");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(push).toHaveBeenCalledWith("/search?q=Bosnalijek");
  });

  it("does not navigate on an empty query", async () => {
    push.mockClear();
    const user = userEvent.setup();
    render(<SearchForm />);
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(push).not.toHaveBeenCalled();
  });
});
