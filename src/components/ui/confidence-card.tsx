import type { ReactNode } from "react";
import {
  clampConfidence,
  confidenceAccent,
  confidenceClass,
  confidenceLabel,
} from "@/lib/confidence";
import type { ConfidenceLevel } from "@/lib/types";
import { Aperture } from "@/components/ui/aperture";

export function ConfidenceCard({
  title,
  confidence,
  sourceCount,
  sourceCapacity = 5,
  children,
  footer,
}: {
  title: string;
  confidence: ConfidenceLevel;
  sourceCount: number;
  sourceCapacity?: number;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const visual = clampConfidence(confidence, sourceCount);
  return (
    <article
      className={`confidence-card relative overflow-hidden border bg-paper-raised p-5 sm:p-6 ${confidenceClass(visual)}`}
    >
      <header className="prose-system mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-sm font-medium tracking-wide text-ink">{title}</h3>
          <p className={`text-xs font-medium ${confidenceAccent(visual)}`}>
            {confidenceLabel(visual)}
          </p>
        </div>
        <Aperture filled={sourceCount} capacity={sourceCapacity} />
      </header>
      <div className="confidence-body prose-editorial text-[1.05rem]">{children}</div>
      {footer ? <div className="prose-system mt-5 border-t border-edge pt-4">{footer}</div> : null}
    </article>
  );
}
