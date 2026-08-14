import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Aperture } from "@/components/ui/aperture";

describe("Aperture", () => {
  it("exposes a source count that is not a star rating", () => {
    render(<Aperture filled={3} capacity={5} />);
    expect(screen.getByLabelText("Sources: 3 of 5")).toBeInTheDocument();
    expect(screen.getByText("Sources")).toBeInTheDocument();
  });
});
