import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { demoBriefing } from "@/lib/mock-briefing";
import type { ThemeId } from "@/lib/types";

type Props = PageProps<"/company/[slug]/themes/[theme]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme } = await params;
  return { title: `Theme · ${theme}` };
}

export default async function ThemeDetailPage({ params }: Props) {
  const { slug, theme: themeId } = await params;
  const theme =
    slug === demoBriefing.slug
      ? demoBriefing.themes.find((t) => t.id === (themeId as ThemeId))
      : undefined;

  return (
    <PlaceholderPage
      title={theme?.title ?? `Theme: ${themeId}`}
      description="Theme detail will expand supported claims, thin signals, unknowns, and per-claim citations. Scaffolded with demo content when available."
    >
      <p className="prose-system text-sm text-ink-muted">
        <Link href={`/company/${slug}`} className="underline-offset-2 hover:underline">
          ← Back to briefing
        </Link>
      </p>
      {theme ? (
        <div className="space-y-4">
          <ConfidenceCard
            title={theme.title}
            confidence={theme.confidence}
            sourceCount={theme.sourceCount}
            sourceCapacity={theme.sourceCapacity}
          >
            <p>{theme.summary}</p>
          </ConfidenceCard>
          <section className="prose-system grid gap-4 sm:grid-cols-3">
            <Bucket title="Supported" items={theme.supported} tone="verified" />
            <Bucket title="Thin" items={theme.thin} tone="gap" />
            <Bucket title="Unknown" items={theme.unknown} tone="faint" />
          </section>
        </div>
      ) : (
        <p className="prose-system text-ink-muted">
          No theme payload for this route yet.
        </p>
      )}
    </PlaceholderPage>
  );
}

function Bucket({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "verified" | "gap" | "faint";
}) {
  const color =
    tone === "verified"
      ? "text-verified"
      : tone === "gap"
        ? "text-gap"
        : "text-ink-faint";

  return (
    <div className="border border-edge bg-paper-raised p-4">
      <h3 className={`text-xs font-medium uppercase tracking-wide ${color}`}>
        {title}
      </h3>
      {items.length > 0 ? (
        <ul className="mt-3 space-y-2 text-sm text-ink-muted">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-ink-faint">None listed</p>
      )}
    </div>
  );
}
