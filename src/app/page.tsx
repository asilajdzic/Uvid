import Link from "next/link";
import { SearchForm } from "@/components/search-form";
import { Aperture } from "@/components/ui/aperture";
import { ConfidenceCard } from "@/components/ui/confidence-card";

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_color-mix(in_srgb,var(--verified)_8%,transparent),_transparent_55%),linear-gradient(180deg,color-mix(in_srgb,var(--gap)_5%,transparent),transparent_40%)]"
      />
      <div className="relative mx-auto flex min-h-[calc(100vh-8.5rem)] max-w-5xl flex-col justify-center px-4 py-16 sm:px-6 sm:py-24">
        <p className="prose-system mb-4 text-xs font-medium uppercase tracking-[0.16em] text-ink-faint">
          Public signals, honest synthesis
        </p>
        <h1 className="max-w-2xl font-serif text-5xl leading-[1.08] tracking-tight text-ink sm:text-6xl">
          Uvid
        </h1>
        <p className="prose-system mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
          Search a company. We pull together whatever public trail exists — reviews,
          LinkedIn presence, news, forums — and synthesize a structured briefing that
          shows what is well supported, what is thin, and what is simply unknown.
        </p>
        <div className="mt-10">
          <SearchForm autofocus />
        </div>
        <p className="prose-system mt-4 text-sm text-ink-faint">
          No fabricated aggregate scores. Sparse data stays sparse.
        </p>

        <section className="mt-16 grid gap-4 sm:grid-cols-2">
          <ConfidenceCard
            title="Culture (example)"
            confidence="high"
            sourceCount={4}
            sourceCapacity={5}
          >
            <p>
              Sharp edges and full contrast when multiple independent sources agree —
              the interface itself signals trust before you read the label.
            </p>
          </ConfidenceCard>
          <ConfidenceCard
            title="Compensation (example)"
            confidence="low"
            sourceCount={2}
            sourceCapacity={5}
          >
            <p>
              Soft borders and reduced contrast when evidence is thin — honesty, not
              an error state. Amber marks gaps; teal marks verification.
            </p>
          </ConfidenceCard>
        </section>

        <div className="prose-system mt-8 flex flex-wrap items-center gap-6 text-sm text-ink-muted">
          <Aperture filled={3} capacity={5} label="Source aperture" />
          <Link href="/methodology" className="underline-offset-2 hover:underline">
            How confidence works
          </Link>
          <Link
            href="/company/northwind-labs"
            className="underline-offset-2 hover:underline"
          >
            View demo briefing
          </Link>
        </div>
      </div>
    </div>
  );
}
