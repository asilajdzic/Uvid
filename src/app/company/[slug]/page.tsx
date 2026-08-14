import type { Metadata } from "next";
import Link from "next/link";
import { SynthesisStatusBanner } from "@/components/synthesis-status";
import { ThemeInsightCard } from "@/components/theme-insight-card";
import { Aperture } from "@/components/ui/aperture";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { clampConfidence, confidenceAccent, confidenceLabel } from "@/lib/confidence";
import { decodeSlug } from "@/lib/slug";
import { getCompanyBriefing } from "@/lib/synthesis/briefing";
import { PRIMARY_THEME_IDS } from "@/lib/types";

type Props = PageProps<"/company/[slug]">;

export const maxDuration = 60;

export async function generateMetadata({
  params,
  searchParams,
}: Props & { searchParams: Promise<{ name?: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { name } = await searchParams;
  return { title: name?.trim() || decodeSlug(slug) };
}

export default async function CompanyBriefingPage({
  params,
  searchParams,
}: Props & { searchParams: Promise<{ name?: string }> }) {
  const { slug } = await params;
  const { name } = await searchParams;
  const briefing = await getCompanyBriefing(slug, name);
  const overall = clampConfidence(
    briefing.overallConfidence,
    briefing.sourceCount,
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="prose-system flex flex-wrap items-center gap-3 text-xs text-ink-faint">
        <span className="uppercase tracking-[0.14em]">Should you work here?</span>
        <span aria-hidden>·</span>
        <span className={confidenceAccent(overall)}>
          {confidenceLabel(overall)}
        </span>
        <span aria-hidden>·</span>
        <Aperture
          filled={briefing.sourceCount}
          capacity={briefing.sourceCapacity}
        />
      </div>

      <h1 className="mt-4 font-serif text-4xl tracking-tight text-ink sm:text-5xl">
        {briefing.name}
      </h1>
      <p className="prose-system mt-3 max-w-2xl text-lg text-ink-muted">
        {briefing.headline}
      </p>

      <div className="mt-6">
        <SynthesisStatusBanner briefing={briefing} />
      </div>

      <div className="mt-6">
        <ConfidenceCard
          title="Synthesized summary"
          confidence={briefing.overallConfidence}
          sourceCount={briefing.sourceCount}
          sourceCapacity={briefing.sourceCapacity}
          footer={
            <div className="flex flex-wrap gap-4 text-xs">
              <Link
                href={`/company/${briefing.slug}/sources`}
                className="text-ink underline-offset-2 hover:underline"
              >
                View sources
              </Link>
              <Link
                href={`/company/${briefing.slug}/gaps`}
                className="text-gap underline-offset-2 hover:underline"
              >
                What we don’t know
              </Link>
            </div>
          }
        >
          <p>{briefing.synthesizedSummary}</p>
        </ConfidenceCard>
      </div>

      <section className="mt-12" aria-labelledby="workplace-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 id="workplace-heading" className="font-serif text-2xl tracking-tight text-ink">
            Pay, culture, and hours
          </h2>
          <p className="prose-system text-sm text-ink-faint">
            What job seekers usually need first
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {briefing.themes
            .filter((theme) => PRIMARY_THEME_IDS.includes(theme.id))
            .map((theme) => (
              <ThemeInsightCard
                key={theme.id}
                theme={theme}
                companySlug={briefing.slug}
              />
            ))}
        </div>
      </section>

      <section className="mt-12" aria-labelledby="context-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 id="context-heading" className="font-serif text-2xl tracking-tight text-ink">
            Company context
          </h2>
          <p className="prose-system text-sm text-ink-faint">
            Leadership, growth, and stability
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {briefing.themes
            .filter((theme) => !PRIMARY_THEME_IDS.includes(theme.id))
            .map((theme) => (
              <ThemeInsightCard
                key={theme.id}
                theme={theme}
                companySlug={briefing.slug}
              />
            ))}
        </div>
      </section>
    </div>
  );
}
