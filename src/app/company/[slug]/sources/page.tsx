import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { demoBriefing } from "@/lib/mock-briefing";

type Props = PageProps<"/company/[slug]/sources">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Sources · ${slug}` };
}

export default async function CompanySourcesPage({ params }: Props) {
  const { slug } = await params;
  const isDemo = slug === demoBriefing.slug;
  const sources = isDemo
    ? demoBriefing.themes.flatMap((theme) =>
        theme.sources.map((source) => ({ ...source, theme: theme.title })),
      )
    : [];

  return (
    <PlaceholderPage
      title="Sources"
      description="Every claim in a briefing should resolve to a citable public signal. This page will list source kind, title, date, and excerpt — system voice, not editorial."
    >
      <p className="prose-system text-sm text-ink-muted">
        <Link href={`/company/${slug}`} className="underline-offset-2 hover:underline">
          ← Back to briefing
        </Link>
      </p>
      {sources.length > 0 ? (
        <ul className="prose-system divide-y divide-edge border border-edge bg-paper-raised">
          {sources.map((source) => (
            <li key={`${source.id}-${source.theme}`} className="px-4 py-4">
              <p className="text-xs uppercase tracking-wide text-ink-faint">
                {source.kind} · {source.theme}
              </p>
              <p className="mt-1 font-medium text-ink">{source.title}</p>
              {source.snippet ? (
                <p className="mt-2 text-sm text-ink-muted">{source.snippet}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="prose-system text-ink-muted">
          No crawled sources yet for this slug.
        </p>
      )}
    </PlaceholderPage>
  );
}
