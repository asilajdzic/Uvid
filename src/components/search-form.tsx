"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

export function SearchForm({
  initialQuery = "",
  autofocus = false,
  size = "lg",
}: {
  initialQuery?: string;
  autofocus?: boolean;
  size?: "sm" | "lg";
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    startTransition(() => {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    });
  }

  const inputSize =
    size === "lg"
      ? "h-14 px-5 text-lg"
      : "h-11 px-4 text-base";

  return (
    <form onSubmit={onSubmit} className="prose-system w-full max-w-xl">
      <label htmlFor="company-search" className="sr-only">
        Search for a company you might work at
      </label>
      <div className="flex gap-2">
        <input
          id="company-search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus={autofocus}
          placeholder="npr. BH Telecom, Bosnalijek, Bingo…"
          className={`${inputSize} min-w-0 flex-1 rounded-[2px] border border-edge-strong bg-paper-raised text-ink outline-none placeholder:text-ink-faint focus:border-verified focus-visible:ring-2 focus-visible:ring-verified focus-visible:ring-offset-2 focus-visible:ring-offset-paper`}
        />
        <button
          type="submit"
          disabled={isPending}
          className={`${inputSize} shrink-0 rounded-[2px] bg-ink px-5 font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-verified focus-visible:ring-offset-2 focus-visible:ring-offset-paper`}
        >
          {isPending ? "Searching…" : "Search"}
        </button>
      </div>
    </form>
  );
}
