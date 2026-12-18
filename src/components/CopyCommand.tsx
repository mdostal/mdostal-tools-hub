"use client";

import { useState } from "react";

/** A shell command with a copy button. The confirmation is announced via a
 *  polite live region; with no clipboard API the text stays selectable. */
export default function CopyCommand({ command, label }: { command: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="group flex items-stretch overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface-2">
      <pre className="min-w-0 flex-1 overflow-x-auto px-4 py-3 font-mono text-sm leading-relaxed text-foreground">
        <code>
          <span aria-hidden className="select-none text-muted">$ </span>
          {command}
        </code>
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label} command`}
        className="flex min-w-20 shrink-0 items-center justify-center gap-1.5 border-l border-border px-3 text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
      >
        <span aria-hidden className={`transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] ${copied ? "motion-safe:scale-110 text-ok" : ""}`}>
          {copied ? "✓" : "⧉"}
        </span>
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? `${label} command copied` : ""}
      </span>
    </div>
  );
}
