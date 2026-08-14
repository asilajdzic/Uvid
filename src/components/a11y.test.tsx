import { render } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { Aperture } from "@/components/ui/aperture";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { PlaceholderPage } from "@/components/placeholder-page";
import { SearchForm } from "@/components/search-form";
import { Disclosure } from "@playground/Disclosure";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

async function expectNoSeriousViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      "color-contrast": { enabled: false },
    },
  });
  const blocking = results.violations.filter(
    (item) => item.impact === "serious" || item.impact === "critical",
  );
  expect(blocking).toEqual([]);
}

describe("axe audit (jsdom)", () => {
  it("passes on core job-seeker components", async () => {
    const { container } = render(
      <main>
        <PlaceholderPage title="Find a workplace" description="Search a BiH employer.">
          <SearchForm />
          <ConfidenceCard title="Culture" confidence="high" sourceCount={3}>
            <p>Independent threads agree.</p>
          </ConfidenceCard>
          <Aperture filled={3} capacity={5} />
          <Disclosure title="A source" defaultOpen>
            <p>Public snippet.</p>
          </Disclosure>
        </PlaceholderPage>
      </main>,
    );
    await expectNoSeriousViolations(container);
  });
});
