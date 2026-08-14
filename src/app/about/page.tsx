import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <PlaceholderPage
      eyebrow="About"
      title="About Uvid"
      description="Uvid is for people choosing where to work. It focuses on compensation, culture, and work-life balance from public signals — without inventing review scores or pretending sparse data is complete."
    >
      <div className="prose-editorial space-y-4 text-lg text-ink">
        <p>
          Leadership and company history still appear as context. The briefing leads
          with what it is like to be employed there, when public discussion exists.
          If pay, culture, and hours are not in the snippets we gathered — or the
          briefing cannot be structured — those themes stay unknown. That is the
          product, not a loading error.
        </p>
        <p className="prose-system text-base text-ink-muted">
          Synthesis runs on the server from public pages only. We do not invent
          salary bands or star ratings.
        </p>
      </div>
    </PlaceholderPage>
  );
}
