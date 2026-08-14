import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { getCompanyBriefing } from "@/lib/synthesis/briefing";

type Props = PageProps<"/company/[slug]/gaps">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const briefing = await getCompanyBriefing(slug);
  return { title: `Gaps · ${briefing.name}` };
}

export default async function CompanyGapsPage({ params }: Props) {
  const { slug } = await params;
  const briefing = await getCompanyBriefing(slug);

  return (
    <PlaceholderPage
      eyebrow="Gaps"
      title="What we don’t know"
      description="Unknown is not failure. This screen lists what public evidence cannot yet support."
    >
      <p className="prose-system text-sm text-ink-muted">
        <Link
          href={`/company/${slug}`}
          className="underline-offset-2 hover:underline"
        >
          ← Back to briefing
        </Link>
      </p>
      <ConfidenceCard title="Unresolved" confidence="unknown" sourceCount={0}>
        <ul className="list-disc space-y-2 pl-5">
          {briefing.gaps.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
      </ConfidenceCard>
    </PlaceholderPage>
  );
}
