import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { sourceKindLabel, sourceOriginLabel } from "@/lib/copy";
import { getCompanyBriefing } from "@/lib/synthesis/briefing";
import { Disclosure } from "@playground/Disclosure";

type Props = PageProps<"/company/[slug]/sources">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const briefing = await getCompanyBriefing(slug);
  return { title: `Sources · ${briefing.name}` };
}

export default async function CompanySourcesPage({ params }: Props) {
  const { slug } = await params;
  const briefing = await getCompanyBriefing(slug);
  const sources = briefing.themes.flatMap((theme) =>
    theme.sources.map((source) => ({ ...source, theme: theme.title })),
  );

  return (
    <PlaceholderPage
      eyebrow="Sources"
      title="Sources"
      description="Every claim traces to a public page or comment we actually found — titles, excerpts, and links, not a review score."
    >
      <p className="prose-system text-sm text-ink-muted">
        <Link
          href={`/company/${slug}`}
          className="underline-offset-2 hover:underline"
        >
          ← Back to briefing
        </Link>
      </p>
      {sources.length > 0 ? (
        <div className="space-y-3">
          {sources.map((source) => (
            <Disclosure
              key={`${source.id}-${source.theme}`}
              title={`${sourceKindLabel(source.kind)} · ${source.title}`}
            >
              <p className="text-xs uppercase tracking-wide text-ink-faint">
                {sourceOriginLabel(source.origin)} · cited in {source.theme}
              </p>
              {source.snippet ? <p className="mt-2">{source.snippet}</p> : null}
              {source.url ? (
                <p className="mt-2">
                  <a
                    href={source.url}
                    className="text-verified underline-offset-2 hover:underline"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open source
                  </a>
                </p>
              ) : null}
            </Disclosure>
          ))}
        </div>
      ) : (
        <p className="prose-system text-ink-muted">
          No public sources were attached to this briefing.
        </p>
      )}
    </PlaceholderPage>
  );
}
