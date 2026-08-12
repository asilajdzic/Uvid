"use client";

import { useId, useState, type ReactNode } from "react";

export interface DisclosureProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

/**
 * APG Disclosure (Show/Hide) pattern.
 * Enter/Space toggle via native <button> behavior — do not override those keys.
 */
export function Disclosure({
  title,
  children,
  defaultOpen = false,
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="border border-edge bg-paper-raised">
      <h3 className="m-0">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-verified focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span>{title}</span>
          <span aria-hidden="true" className="text-ink-faint">
            {open ? "−" : "+"}
          </span>
        </button>
      </h3>
      <div id={panelId} hidden={!open} className="border-t border-edge px-4 py-3 text-sm text-ink-muted">
        {open ? children : null}
      </div>
    </div>
  );
}
