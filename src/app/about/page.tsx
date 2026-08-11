import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <PlaceholderPage
      title="About Uvid"
      description="Uvid helps candidates and researchers understand an employer from public signals — without inventing aggregate review scores or pretending sparse data is complete."
    >
      <div className="prose-editorial space-y-4 text-lg text-ink">
        <p>
          The product promise is epistemic honesty: when Glassdoor/Indeed coverage,
          LinkedIn presence, news mentions, and forum discussions are thin, the UI
          looks unresolved on purpose.
        </p>
        <p className="prose-system text-base text-ink-muted">
          This page is a scaffold placeholder for mission, privacy stance, and
          sourcing ethics.
        </p>
      </div>
    </PlaceholderPage>
  );
}
