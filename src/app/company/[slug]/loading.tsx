export default function CompanyLoading() {
  return (
    <div
      className="mx-auto max-w-5xl px-4 py-16 sm:px-6"
      aria-busy="true"
      aria-live="polite"
    >
      <p className="prose-system text-xs uppercase tracking-[0.14em] text-ink-faint">
        Gathering public signals
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight text-ink">
        Writing briefing…
      </h1>
      <p className="prose-system mt-3 max-w-xl text-ink-muted">
        Fetching public talk about pay, culture, and hours, then structuring what
        is supported, thin, or unknown. Sparse data stays sparse.
      </p>
      <div className="mt-10 grid gap-4 lg:grid-cols-3" aria-hidden>
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-[2px] border border-dashed border-edge bg-paper-sunken"
          />
        ))}
      </div>
    </div>
  );
}
