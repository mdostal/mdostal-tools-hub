"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One input that narrows the landing page's cards by name, pitch or group.
 * The cards stay server-rendered: this only toggles `hidden` on elements
 * marked [data-tool] (their text is in the attribute), on a section's lead
 * card [data-tool-lead], and on a whole section [data-tool-group] once none
 * of its cards match. Press "/" to focus it, Enter to jump to the first match,
 * Escape to clear. The query lives in the URL (?q=), so a filtered list can be
 * shared or reloaded; it is read once on load and kept in step with replaceState.
 */
export default function ToolFilter({ total }: { total: number }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(total);
  const input = useRef<HTMLInputElement>(null);

  // Read ?q= once on load (after hydration, so the server markup stays the unfiltered list).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) requestAnimationFrame(() => setQuery(q));
  }, []);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll<HTMLElement>("[data-tool]").forEach((el) => {
      const match = !q || (el.dataset.tool ?? "").includes(q);
      el.hidden = !match;
      if (match) count++;
    });
    // A section's lead card (the Pantheon umbrella) is not counted; it shows only if it matches too.
    document.querySelectorAll<HTMLElement>("[data-tool-lead]").forEach((el) => {
      el.hidden = Boolean(q) && !(el.dataset.toolLead ?? "").includes(q);
    });
    document.querySelectorAll<HTMLElement>("[data-tool-group]").forEach((group) => {
      group.hidden = Boolean(q) && !group.querySelector("[data-tool]:not([hidden])");
    });
    // Keep the URL in step without adding history entries.
    const url = new URL(window.location.href);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
    // Defer the count so the effect itself never sets state synchronously.
    const id = requestAnimationFrame(() => setShown(count));
    return () => cancelAnimationFrame(id);
  }, [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const active = query.trim().length > 0;
  return (
    <div role="search" className="max-w-md">
      <label htmlFor="tool-filter" className="mb-2 flex items-baseline justify-between gap-3 text-sm font-medium text-foreground">
        <span>
          Filter {total} tools
        </span>
        <span className="hidden font-normal text-muted sm:inline">
          Press <kbd className="rounded border border-border-strong px-1.5 font-mono text-[0.8125rem] text-foreground">/</kbd> to focus
        </span>
      </label>
      <div className="relative">
        <input
          ref={input}
          id="tool-filter"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
            if (e.key === "Enter") {
              // Jump to the first match: the results usually start below the hero.
              e.preventDefault();
              const first = document.querySelector<HTMLElement>("[data-tool]:not([hidden])");
              first?.scrollIntoView({ block: "center" });
              first?.querySelector<HTMLElement>("a.card-link")?.focus({ preventScroll: true });
            }
          }}
          placeholder="memory, map, CLI, secrets…"
          autoComplete="off"
          aria-describedby="tool-filter-status"
          className="min-h-12 w-full rounded-[var(--radius-md)] border border-border-strong bg-surface px-4 text-base text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </div>
      <div className={`flex flex-wrap items-center gap-x-3 text-sm text-muted ${active ? "mt-2 min-h-6" : ""}`}>
        <p id="tool-filter-status" role="status" aria-live="polite">
          {active ? (shown === 0 ? `No tools match “${query.trim()}”.` : `${shown} of ${total} tools match. Press Enter to jump to ${shown === 1 ? "it" : "the first"}.`) : ""}
        </p>
        {active ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
            className="inline-flex min-h-11 items-center rounded-md font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-accent"
          >
            Clear filter
          </button>
        ) : null}
      </div>
    </div>
  );
}
