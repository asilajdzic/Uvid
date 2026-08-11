import Link from "next/link";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import type { ThemeInsight } from "@/lib/types";

export function ThemeInsightCard({
  theme,
  companySlug,
}: {
  theme: ThemeInsight;
  companySlug: string;
}) {
  return (
    <ConfidenceCard
      title={theme.title}
      confidence={theme.confidence}
      sourceCount={theme.sourceCount}
      sourceCapacity={theme.sourceCapacity}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <span>
            {theme.supported.length} supported · {theme.thin.length} thin ·{" "}
            {theme.unknown.length} unknown
          </span>
          <Link
            href={`/company/${companySlug}/themes/${theme.id}`}
            className="text-ink underline-offset-2 hover:underline"
          >
            Open theme
          </Link>
        </div>
      }
    >
      <p>{theme.summary}</p>
    </ConfidenceCard>
  );
}
