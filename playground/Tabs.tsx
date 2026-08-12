"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface TabItem {
  id: string;
  label: string;
  panel: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  label: string;
}

/**
 * APG Tabs pattern with roving tabindex.
 * Activation model: automatic — Left/Right/Home/End both move focus and select the tab.
 * (Manual activation would require Enter/Space to select after focus moves.)
 */
export function Tabs({ items, defaultTabId, label }: TabsProps) {
  const baseId = useId();
  const [selectedId, setSelectedId] = useState(
    defaultTabId ?? items[0]?.id ?? "",
  );
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function focusTab(index: number) {
    const next = ((index % items.length) + items.length) % items.length;
    const nextId = items[next]?.id;
    if (!nextId) return;
    setSelectedId(nextId);
    tabRefs.current[next]?.focus();
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusTab(index + 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusTab(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusTab(0);
        break;
      case "End":
        event.preventDefault();
        focusTab(items.length - 1);
        break;
      default:
        break;
    }
  }

  if (items.length === 0) return null;

  return (
    <div className="border border-edge bg-paper-raised">
      <div
        role="tablist"
        aria-label={label}
        className="flex flex-wrap border-b border-edge"
      >
        {items.map((item, index) => {
          const selected = item.id === selectedId;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              className={`px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-verified ${
                selected
                  ? "border-b-2 border-verified font-medium text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
              onClick={() => setSelectedId(item.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {items.map((item) => {
        const selected = item.id === selectedId;
        const tabId = `${baseId}-tab-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            hidden={!selected}
            tabIndex={0}
            className="px-4 py-4 text-sm text-ink-muted outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-verified"
          >
            {selected ? item.panel : null}
          </div>
        );
      })}
    </div>
  );
}
