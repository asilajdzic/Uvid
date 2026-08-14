import Link from "next/link";

const links = [
  { href: "/search", label: "Search" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="prose-system border-b border-edge bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <Link href="/" className="group flex items-baseline gap-2">
          <span className="font-serif text-xl tracking-tight text-ink">Uvid</span>
          <span className="hidden text-xs text-ink-faint sm:inline">
            pay, culture, hours
          </span>
        </Link>
        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-sm text-ink-muted"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-ink outline-none focus-visible:text-ink focus-visible:ring-2 focus-visible:ring-verified"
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
          Uvid helps you judge pay, culture, and hours from public signals. Sparse
          data stays sparse.
        </p>
        <p className="text-ink-faint">© {new Date().getFullYear()} Uvid</p>
      </div>
    </footer>
  );
}
