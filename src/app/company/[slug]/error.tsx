"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function CompanyError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="prose-system text-xs uppercase tracking-[0.14em] text-gap">
        Briefing failed
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight text-ink">
        We could not finish this page
      </h1>
      <p className="prose-system mt-3 text-ink-muted">
        Something went wrong on our side. You can retry or go back to search.
      </p>
      <div className="prose-system mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-[2px] bg-ink px-4 py-2 text-sm font-medium text-paper outline-none focus-visible:ring-2 focus-visible:ring-verified focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          Try again
        </button>
        <Link
          href="/search"
          className="rounded-[2px] border border-edge px-4 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-verified"
        >
          Back to search
        </Link>
      </div>
    </div>
  );
}
