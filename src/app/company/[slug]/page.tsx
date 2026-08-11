import type { Metadata } from "next";
import Link from "next/link";
import { ThemeInsightCard } from "@/components/theme-insight-card";
import { Aperture } from "@/components/ui/aperture";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { confidenceAccent, confidenceLabel } from "@/lib/confidence";
import { demoBriefing } from "@/lib/mock-briefing";
import type { CompanyBriefing } from "@/lib/types";

type Props = PageProps<"/company/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const briefing = getBriefing(slug);
  return {
    title: briefing?.name ?? decodeSlug(slug),
  };
}

export default async function CompanyBriefingPage({ params }: Props) {
  const { slug } = await params;
  const briefing = getBriefing(slug);
  const name = briefing?.name ?? decodeSlug(slug);

  if (!briefing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="prose-system text-xs uppercase tracking-[0.14em] text-ink-faint">
          Company briefing
        </p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight text-ink">{name}</h1>
        <p className="prose-system mt-4 text-ink-muted">
          Signal crawl and LLM synthesis are not wired for this employer yet. This
          route is scaffolded — try the{" "}
          <Link href="/company/northwind-labs" className="text-verified underline-offset-2 hover:underline">
            Northwind Labs demo
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="prose-system flex flex-wrap items-center gap-3 text-xs text-ink-faint">
        <span className="uppercase tracking-[0.14em]">Company briefing</span>
        <span aria-hidden>·</span>
        <span className={confidenceAccent(briefing.overallConfidence)}>
          {confidenceLabel(briefing.overallConfidence)}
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

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="font-serif text-2xl tracking-tight text-ink">Themes</h2>
          <p className="prose-system text-sm text-ink-faint">
            Visual sharpness tracks confidence
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {briefing.themes.map((theme) => (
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

function getBriefing(slug: string): CompanyBriefing | null {
  if (slug === demoBriefing.slug) return demoBriefing;
  return null;
}

function decodeSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
