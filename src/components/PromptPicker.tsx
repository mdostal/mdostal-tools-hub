"use client";

import { useEffect, useRef, useState } from "react";
import { SCOPES, buildPrompt, type ScopeId } from "@/lib/prompts";

/** The panel at the top of the landing page: pick what to scan, copy the
 *  prompt, paste it into an agent. If the clipboard is refused, the prompt
 *  opens with its text selected so Ctrl+C / Cmd+C works. */
export default function PromptPicker({ catalog, siteUrl, focus }: { catalog: string; siteUrl: string; focus: string[] }) {
  const [scope, setScope] = useState<ScopeId>("all");
  const [state, setState] = useState<"idle" | "copied" | "selected">("idle");
  const details = useRef<HTMLDetailsElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const prompt = buildPrompt({ scope, catalog, siteUrl, focus });
  const current = SCOPES.find((s) => s.id === scope)!;

  async function copy() {
    let next: "copied" | "selected" = "copied";
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      next = "selected";
      if (details.current) details.current.open = true;
      const sel = window.getSelection();
      if (pre.current && sel) sel.selectAllChildren(pre.current);
    }
    setState(next);
    window.clearTimeout(timer.current);
    // The Ctrl+C help stays until the next action; only "Copied" fades.
    if (next === "copied") timer.current = window.setTimeout(() => setState("idle"), 4000);
  }

  return (
    <section aria-labelledby="prompt-title" className="rounded-[var(--radius-lg)] border border-border-strong bg-surface p-4 sm:p-5">
      <p id="prompt-title" className="text-pretty text-lg font-semibold tracking-tight text-foreground sm:text-xl">
        Copy this prompt to see if any of these tools are useful for something you&rsquo;re doing
      </p>
      <p className="mt-1 max-w-3xl text-pretty text-sm leading-relaxed text-muted">
        Paste it into Claude Code, Codex or another coding agent. It reads your work, scores every tool, and writes a setup prompt for each one that fits.
      </p>
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <fieldset className="min-w-0">
          <legend className="sr-only">What should it scan?</legend>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {SCOPES.map((s) => (
              <label
                key={s.id}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border-strong px-3 text-center text-sm font-medium text-foreground transition-colors hover:bg-surface-2 has-[:checked]:border-accent has-[:checked]:bg-surface-2 has-[:checked]:text-accent-text has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent sm:px-4"
              >
                <input
                  type="radio"
                  name="prompt-scope"
                  value={s.id}
                  checked={scope === s.id}
                  onChange={() => {
                    setScope(s.id);
                    setState("idle");
                  }}
                  className="sr-only"
                />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={copy}
          aria-describedby="prompt-hint"
          className="mk-bounce inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent px-6 text-base font-semibold text-on-accent sm:w-auto sm:min-w-44"
        >
          {state === "copied" ? "Copied" : state === "selected" ? "Text selected" : "Copy prompt"}
        </button>
      </div>
      <p id="prompt-hint" className="mt-3 text-sm text-muted">
        {current.hint}
      </p>
      <p role="status" aria-live="polite" className={state === "selected" ? "mt-1 text-sm text-foreground" : "sr-only"}>
        {state === "copied" ? "Prompt copied" : state === "selected" ? "Your browser blocked copying. The prompt is selected: press Ctrl+C or Cmd+C." : ""}
      </p>
      <details ref={details} className="mt-1">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-accent">
          Read the prompt
        </summary>
        <pre
          ref={pre}
          tabIndex={0}
          role="region"
          aria-label={`Prompt: ${current.label}`}
          className="mt-2 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-[var(--radius-md)] border border-border bg-surface-2 p-4 font-mono text-[0.8125rem] leading-relaxed text-foreground [overflow-wrap:anywhere]"
        >
          {prompt}
        </pre>
      </details>
    </section>
  );
}
