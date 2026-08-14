import type { ReactNode } from "react";

/** Shared inner layout for secondary pages. */
export function PlaceholderPage({
  title,
  description,
  eyebrow,
  children,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      {eyebrow ? (
        <p className="prose-system mb-3 text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
        {title}
      </h1>
      <p className="prose-system mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
        {description}
      </p>
      {children ? <div className="mt-10 space-y-6">{children}</div> : null}
    </div>
  );
}
