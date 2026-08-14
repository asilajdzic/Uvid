import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ConfidenceCard } from "@/components/ui/confidence-card";

describe("ConfidenceCard", () => {
  it("labels high confidence as well supported", () => {
    render(
      <ConfidenceCard title="Culture" confidence="high" sourceCount={4}>
        <p>Peers describe a calm team.</p>
      </ConfidenceCard>,
    );
    expect(screen.getByText("Culture")).toBeInTheDocument();
    expect(screen.getByText("Well supported")).toBeInTheDocument();
    expect(screen.getByText("Peers describe a calm team.")).toBeInTheDocument();
  });

  it("will not show well supported when the aperture is empty", () => {
    render(
      <ConfidenceCard title="Compensation" confidence="high" sourceCount={0}>
        <p>No public pay trail.</p>
      </ConfidenceCard>,
    );
    expect(screen.getByText("Unknown")).toBeInTheDocument();
    expect(screen.queryByText("Well supported")).not.toBeInTheDocument();
  });
});
