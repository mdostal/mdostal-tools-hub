"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One input that narrows the landing page's cards by name, pitch or group.
 * The cards stay server-rendered: this only toggles `hidden` on elements
 * marked [data-tool] (their text is in the attribute), on a section's lead
 * card [data-tool-lead], and on a whole section [data-tool-group] once none
 * of its cards match. Press "/" to focus it, Enter to jump to the first match, Escape to clear.
 */
export default function ToolFilter({ total }: { total: number }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(total);
  const input = useRef<HTMLInputElement>(null);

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

  return (
    <div className="mt-8 max-w-md">
      <label htmlFor="tool-filter" className="mb-2 block text-sm font-medium text-foreground">
        Filter tools <span className="font-normal text-muted">(press /)</span>
      </label>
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
        className="min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-surface px-4 text-base text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
      />
      <p role="status" aria-live="polite" className="mt-2 text-sm text-muted">
        {query.trim() ? (shown === 0 ? "No tools match. Try a shorter word." : `${shown} of ${total} tools match. Press Enter to jump to ${shown === 1 ? "it" : "the first"}.`) : " "}
      </p>
    </div>
  );
}
