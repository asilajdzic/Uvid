import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { SearchForm } from "@/components/search-form";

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

  return (
    <PlaceholderPage
      title={query ? `Results for “${query}”` : "Search employers"}
      description={
        query
          ? "Disambiguation and ranked public-signal matches will appear here. For now, open the demo briefing to preview the synthesis UI."
          : "Enter a company name to gather public employer signals."
      }
    >
      <SearchForm initialQuery={query} size="sm" />
      {query ? (
        <ul className="prose-system divide-y divide-edge border border-edge bg-paper-raised">
          <li>
            <Link
              href={`/company/${slugify(query)}`}
              className="flex flex-col gap-1 px-4 py-4 transition-colors hover:bg-paper-sunken sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="font-medium text-ink">{query}</span>
              <span className="text-sm text-ink-faint">
                Provisional match · signal crawl not wired yet
              </span>
            </Link>
          </li>
          <li>
            <Link
              href="/company/northwind-labs"
              className="flex flex-col gap-1 px-4 py-4 transition-colors hover:bg-paper-sunken sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="font-medium text-ink">Northwind Labs</span>
              <span className="text-sm text-verified">Demo briefing available</span>
            </Link>
          </li>
        </ul>
      ) : null}
    </PlaceholderPage>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
