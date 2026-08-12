import type { Metadata } from "next";
import { Disclosure } from "@playground/Disclosure";
import { Modal } from "@playground/Modal";
import { Tabs } from "@playground/Tabs";

export const metadata: Metadata = {
  title: "Playground",
};

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="space-y-3">
        <p className="prose-system text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
          Keyboard lab
        </p>
        <h1 className="font-serif text-4xl tracking-tight text-ink">
          Component playground
        </h1>
        <p className="prose-system max-w-2xl text-ink-muted">
          Three hand-rolled APG patterns — Disclosure, Tabs, Modal. Use Tab,
          Shift+Tab, arrows, Enter/Space, and Escape only. Focus rings must stay
          visible.
        </p>
      </header>

      <section className="space-y-3" aria-labelledby="disclosure-heading">
        <h2 id="disclosure-heading" className="font-serif text-2xl text-ink">
          Disclosure
        </h2>
        <Disclosure title="What is a public employer signal?">
          <p>
            Reviews, LinkedIn presence, news mentions, and forum threads that
            already exist in public. Uvid synthesizes them — it does not invent
            scores when the trail is thin.
          </p>
        </Disclosure>
      </section>

      <section className="space-y-3" aria-labelledby="tabs-heading">
        <h2 id="tabs-heading" className="font-serif text-2xl text-ink">
          Tabs
        </h2>
        <p className="prose-system text-sm text-ink-faint">
          Activation: automatic — arrow keys move focus and select the panel.
        </p>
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
                  Soft edges, reduced contrast, muted amber. Evidence exists but
                  is thin — honesty, not an error.
                </p>
              ),
            },
            {
              id: "unknown",
              label: "Unknown",
              panel: (
                <p>
                  Dashed border and sunken paper. We will not invent a picture
                  where public signals do not exist.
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
          <label className="block space-y-1 text-ink">
            <span className="text-xs uppercase tracking-wide text-ink-faint">
              Optional note
            </span>
            <input
              type="text"
              className="w-full rounded-[2px] border border-edge-strong bg-paper px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-verified"
              placeholder="Type something, then Tab around…"
            />
          </label>
          <button
            type="button"
            className="rounded-[2px] bg-verified px-3 py-2 text-sm font-medium text-paper outline-none focus-visible:ring-2 focus-visible:ring-verified focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Acknowledge
          </button>
        </Modal>
      </section>
    </div>
  );
}
