/**
 * Literal source aperture — filled/empty dots, never a star rating.
 * Communicates how many independent sources back a claim.
 */
export function Aperture({
  filled,
  capacity = 5,
  label = "Sources",
}: {
  filled: number;
  capacity?: number;
  label?: string;
}) {
  const safeCapacity = Math.max(1, Math.min(capacity, 8));
  const safeFilled = Math.max(0, Math.min(filled, safeCapacity));

  return (
    <span
      className="prose-system inline-flex items-center gap-2 text-xs tracking-wide text-ink-muted"
      title={`${safeFilled} of ${safeCapacity} source slots filled`}
      aria-label={`${label}: ${safeFilled} of ${safeCapacity}`}
    >
      <span className="font-medium uppercase text-[0.65rem] text-ink-faint">
        {label}
      </span>
      <span className="flex gap-[0.15rem] text-[0.7rem] leading-none" aria-hidden>
        {Array.from({ length: safeCapacity }, (_, i) => (
          <span
            key={i}
            className={i < safeFilled ? "text-ink" : "text-ink-faint/45"}
          >
            ●
          </span>
        ))}
      </span>
    </span>
  );
}
