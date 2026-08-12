import Link from "next/link";

const links = [
  { href: "/", label: "Search" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
  { href: "/health", label: "Health" },
  { href: "/playground", label: "Playground" },
] as const;

export function SiteHeader() {
  return (
    <header className="prose-system border-b border-edge bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="group flex items-baseline gap-2">
          <span className="font-serif text-xl tracking-tight text-ink">Uvid</span>
          <span className="hidden text-xs text-ink-faint sm:inline">
            employer signal synthesis
          </span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-4 text-sm text-ink-muted">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="prose-system mt-auto border-t border-edge">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Uvid synthesizes public signals. Sparse data stays sparse — we do not invent scores.
        </p>
        <p className="text-ink-faint">© {new Date().getFullYear()} Uvid</p>
      </div>
    </footer>
  );
}
