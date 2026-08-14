import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Disclosure } from "@playground/Disclosure";
import { Modal } from "@playground/Modal";
import { Tabs } from "@playground/Tabs";

export const metadata: Metadata = {
  title: "Playground",
  robots: { index: false, follow: false },
};

export default function PlaygroundPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-3">
        <p className="prose-system text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
          Local only
        </p>
        <h1 className="font-serif text-4xl tracking-tight text-ink">
          Component playground
        </h1>
        <p className="prose-system max-w-2xl text-ink-muted">
          Keyboard patterns used in the product. This page is hidden in production.
        </p>
      </header>

      <section className="space-y-3" aria-labelledby="disclosure-heading">
        <h2 id="disclosure-heading" className="font-serif text-2xl text-ink">
          Disclosure
        </h2>
        <Disclosure title="What is a public employer signal?">
          <p>
            Reviews, news mentions, and forum threads that already exist in public.
            Uvid synthesizes them — it does not invent scores when the trail is thin.
          </p>
        </Disclosure>
      </section>

      <section className="space-y-3" aria-labelledby="tabs-heading">
        <h2 id="tabs-heading" className="font-serif text-2xl text-ink">
          Tabs
        </h2>
        <Tabs
          label="Confidence levels"
          items={[
            {
              id: "high",
              label: "High",
              panel: (
                <p>
                  Sharp edges, full contrast, teal accent. Multiple independent
                  sources converge.
                </p>
              ),
            },
            {
              id: "low",
              label: "Low",
              panel: (
                <p>
                  Soft edges, reduced contrast, muted amber. Evidence exists but is
                  thin — honesty, not an error.
                </p>
              ),
            },
            {
              id: "unknown",
              label: "Unknown",
              panel: (
                <p>
                  Dashed border and sunken paper. We will not invent a picture where
                  public signals do not exist.
                </p>
              ),
            },
          ]}
        />
      </section>

      <section className="space-y-3" aria-labelledby="modal-heading">
        <h2 id="modal-heading" className="font-serif text-2xl text-ink">
          Modal
        </h2>
        <Modal title="Confirm sparse data stance" triggerLabel="Open modal">
          <p>
            Sparse public evidence stays unresolved. Closing this dialog returns
            focus to the trigger.
          </p>
        </Modal>
      </section>
    </div>
  );
}
