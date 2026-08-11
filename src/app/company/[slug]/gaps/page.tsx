import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { demoBriefing } from "@/lib/mock-briefing";

type Props = PageProps<"/company/[slug]/gaps">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Gaps · ${slug}` };
}

export default async function CompanyGapsPage({ params }: Props) {
  const { slug } = await params;
  const gaps =
    slug === demoBriefing.slug
      ? demoBriefing.gaps
      : ["Signal crawl not run — unknown is the default state."];

  return (
    <PlaceholderPage
      title="Gaps & unknowns"
      description="Unknown is not failure. This screen inventories what public evidence cannot yet support, so users do not over-read silence as a score."
    >
      <p className="prose-system text-sm text-ink-muted">
        <Link href={`/company/${slug}`} className="underline-offset-2 hover:underline">
          ← Back to briefing
        </Link>
      </p>
      <ConfidenceCard title="Unresolved" confidence="unknown" sourceCount={0}>
        <ul className="list-disc space-y-2 pl-5">
          {gaps.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
      </ConfidenceCard>
    </PlaceholderPage>
  );
}
