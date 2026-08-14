import Link from "next/link";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { themeFindingQuotes } from "@/lib/synthesis/map";
import type { ThemeInsight } from "@/lib/types";

export function ThemeInsightCard({
  theme,
  companySlug,
}: {
  theme: ThemeInsight;
  companySlug: string;
}) {
  const quotes = themeFindingQuotes(theme);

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
      {quotes.length > 0 ? (
        <ul className="prose-system mt-4 space-y-3 text-sm text-ink-muted">
          {quotes.map((item) => (
            <li key={`${item.label}-${item.text}`}>
              <span
                className={`mr-2 text-xs font-medium ${
                  item.label === "Supported" ? "text-verified" : "text-gap"
                }`}
              >
                {item.label}
              </span>
              {item.text}
            </li>
          ))}
        </ul>
      ) : null}
    </ConfidenceCard>
  );
}
