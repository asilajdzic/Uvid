import type { Metadata } from "next";
import { Aperture } from "@/components/ui/aperture";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Methodology",
};

export default function MethodologyPage() {
  return (
    <PlaceholderPage
      title="Methodology"
      description="Confidence is not a star rating. It is a statement about how much independent public evidence supports a claim — and the interface teaches that before you read the label."
    >
      <div className="grid gap-4">
        <ConfidenceCard title="High confidence" confidence="high" sourceCount={5}>
          <p>
            Sharp corners, full opacity, teal accent. Multiple independent sources
            converge. Editorial voice earns authority here.
          </p>
        </ConfidenceCard>
        <ConfidenceCard title="Low confidence" confidence="low" sourceCount={2}>
          <p>
            Soft edges, reduced contrast, muted amber. Evidence exists but is thin —
            not an error, just honesty.
          </p>
        </ConfidenceCard>
        <ConfidenceCard title="Unknown" confidence="unknown" sourceCount={0}>
          <p>
            Dashed border, sunken paper. We will not invent a picture where public
            signals do not exist.
          </p>
        </ConfidenceCard>
      </div>
      <div className="prose-system rounded-[2px] border border-edge bg-paper-raised p-5">
        <h2 className="text-sm font-medium text-ink">Source aperture</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Source count is shown as a literal aperture — filled and empty dots — so it
          cannot be mistaken for a review score.
        </p>
        <div className="mt-4">
          <Aperture filled={3} capacity={5} />
        </div>
      </div>
    </PlaceholderPage>
  );
}
