import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="prose-system text-xs uppercase tracking-[0.14em] text-ink-faint">
        Not found
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight text-ink">
        This page is not here
      </h1>
      <p className="prose-system mt-3 text-ink-muted">
        The link may be outdated, or the page is not part of Uvid.
      </p>
      <div className="prose-system mt-6 flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-[2px] bg-ink px-4 py-2 text-sm font-medium text-paper outline-none focus-visible:ring-2 focus-visible:ring-verified focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          Back home
        </Link>
        <Link
          href="/search"
          className="rounded-[2px] border border-edge px-4 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-verified"
        >
          Search a company
        </Link>
      </div>
    </div>
  );
}
