import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { SearchForm } from "@/components/search-form";
import { searchCompanies } from "@/lib/signals/gather";

export const metadata: Metadata = {
  title: "Search",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const results = query ? await searchCompanies(query) : [];

  return (
    <PlaceholderPage
      eyebrow="Search"
      title={query ? `Results for “${query}”` : "Find a workplace"}
      description={
        query
          ? "Matches from Bosnian Wikipedia and known BiH employers. If the company is not listed, you can still open a briefing."
          : "Enter a company to see public signals on pay, culture, and work-life."
      }
    >
      <SearchForm initialQuery={query} size="sm" />
      {query ? (
        results.length > 0 ? (
          <ul className="prose-system divide-y divide-edge border border-edge bg-paper-raised">
            {results.map((result) => (
              <li key={`${result.slug}-${result.name}`}>
                <Link
                  href={`/company/${result.slug}?name=${encodeURIComponent(result.name)}`}
                  prefetch={false}
                  className="flex flex-col gap-1 px-4 py-4 transition-colors hover:bg-paper-sunken focus-visible:bg-paper-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-verified sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-medium text-ink">{result.name}</span>
                  <span className="text-sm text-ink-faint">{result.hint}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="prose-system text-ink-muted">
            No matches yet. Try the legal name (for example BH Telecom or
            Bosnalijek).
          </p>
        )
      ) : null}
    </PlaceholderPage>
  );
}
