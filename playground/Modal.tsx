"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export interface ModalProps {
  title: string;
  triggerLabel: string;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((el) => !el.hasAttribute("disabled") && !el.closest("[inert]"));
}

/**
 * APG Dialog (Modal) pattern: role=dialog, aria-modal, focus trap, Escape,
 * and restore focus to the trigger on close.
 */
export function Modal({ title, triggerLabel, children }: ModalProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const openModal = useCallback(() => {
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) {
        const restore = previouslyFocused.current ?? triggerRef.current;
        restore?.focus();
        wasOpen.current = false;
      }
      return;
    }

    wasOpen.current = true;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusables = getFocusable(dialog);
    (focusables[0] ?? dialog).focus();

    const inertTargets = [document.querySelector("main"), document.querySelector("header"), document.querySelector("footer")].filter(
      (node): node is HTMLElement => node instanceof HTMLElement,
    );

    inertTargets.forEach((node) => {
      node.setAttribute("aria-hidden", "true");
      node.setAttribute("inert", "");
    });

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const nodes = getFocusable(dialogRef.current);
      if (nodes.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      inertTargets.forEach((node) => {
        node.removeAttribute("aria-hidden");
        node.removeAttribute("inert");
      });
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="rounded-[2px] bg-ink px-4 py-2 text-sm font-medium text-paper outline-none focus-visible:ring-2 focus-visible:ring-verified focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        onClick={openModal}
      >
        {triggerLabel}
      </button>

      {mounted && open
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-ink/40"
                aria-hidden="true"
                onClick={close}
              />
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                tabIndex={-1}
                className="relative z-10 w-full max-w-md border border-edge bg-paper-raised p-5 shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-verified"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2
                    id={titleId}
                    className="font-serif text-xl tracking-tight text-ink"
                  >
                    {title}
                  </h2>
                  <button
                    type="button"
                    className="rounded-[2px] border border-edge px-2 py-1 text-xs text-ink outline-none focus-visible:ring-2 focus-visible:ring-verified"
                    onClick={close}
                  >
                    Close
                  </button>
                </div>
                <div
                  id={descriptionId}
                  className="space-y-4 text-sm text-ink-muted"
                >
                  {children}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
