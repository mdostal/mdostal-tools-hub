"use client";

import { useRef, useState } from "react";

/** A shell command with a copy button. The confirmation is announced via a
 *  polite live region; with no clipboard API the text stays selectable. */
export default function CopyCommand({ command, label }: { command: string; label: string }) {
  const [copied, setCopied] = useState<false | "copied" | "selected">(false);
  const pre = useRef<HTMLPreElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied("copied");
    } catch {
      // No clipboard access (an insecure context or a denied permission):
      // select the command so Ctrl+C / Cmd+C copies it, and say so.
      const sel = window.getSelection();
      if (pre.current && sel) {
        const range = document.createRange();
        range.selectNodeContents(pre.current);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      setCopied("selected");
    }
    window.setTimeout(() => setCopied(false), 2400);
  }
  return (
    <div className="group flex items-stretch overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface-2">
      <pre ref={pre} className="min-w-0 flex-1 whitespace-pre-wrap px-4 py-3 font-mono [overflow-wrap:anywhere] text-sm leading-relaxed text-foreground">
        <code>
          <span aria-hidden className="select-none text-muted">$ </span>
          {command}
        </code>
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label} command`}
        className="flex min-h-11 min-w-20 shrink-0 items-center justify-center gap-1.5 border-l border-border px-3 text-[0.8125rem] font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
      >
        <span aria-hidden className={`transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] ${copied ? "motion-safe:scale-105 text-ok" : ""}`}>
          {copied ? "✓" : "⧉"}
        </span>
        {copied === "copied" ? "Copied" : copied === "selected" ? "Selected" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied === "copied" ? `${label} command copied` : copied === "selected" ? `${label} command selected: press Ctrl+C or Cmd+C to copy` : ""}
      </span>
    </div>
  );
}
