import type { CompanyBriefing } from "@/lib/types";
import { formatUpdated, signalOriginLabel, userFacingFallbackReason } from "@/lib/copy";
import { Modal } from "@playground/Modal";

export function SynthesisStatusBanner({ briefing }: { briefing: CompanyBriefing }) {
  const originLabel = signalOriginLabel(briefing.signalOrigin);

  if (briefing.synthesisStatus === "fallback") {
    const reason = userFacingFallbackReason(
      briefing.fallbackReason ?? "We could not finish this briefing.",
    );

    return (
      <div className="flex flex-col gap-3 border border-dashed border-gap/50 bg-gap-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="prose-system text-sm text-ink-muted">
          <span className="font-medium text-gap">Unknown on purpose.</span> {reason}{" "}
          Sources: {originLabel}.
        </p>
        <Modal title="Why this is unknown" triggerLabel="Why?">
          <p>
            Uvid only writes from public snippets it actually gathered. If those
            snippets are missing, or the briefing cannot be structured, we show
            unknown instead of inventing scores.
          </p>
          <p>This is not a hidden review of the employer — it is a data gap.</p>
        </Modal>
      </div>
    );
  }

  return (
    <p className="prose-system text-sm text-ink-faint">
      Sources: {originLabel}. Last updated {formatUpdated(briefing.lastUpdated)}.
    </p>
  );
}
