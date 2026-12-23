import type { ToolEntry } from "@/lib/tools";

/** What a visitor can do with the tool, in plain words (not internal tiers):
 *  run it in the browser, read its docs site, install a CLI, or read the source. */
export function toolStatus(tool: ToolEntry): { key: "live" | "pages" | "cli" | "source" | "private"; label: string } {
  if (tool.liveUrl) return { key: "live", label: "Runs in your browser" };
  if (!tool.repoUrl && !tool.pagesUrl) return { key: "private", label: "Private beta" };
  if (tool.pagesUrl) return { key: "pages", label: tool.status === "cli" ? "CLI with docs site" : "Docs site and source" };
  if (tool.status === "cli") return { key: "cli", label: "Command-line tool" };
  return { key: "source", label: "Source on GitHub" };
}

/** Status pill. Shape + text carry the meaning, not colour alone; it never
 *  animates (a pulsing dot is an endless loop with no way to pause it). */
export default function StatusBadge({ tool, className = "" }: { tool: ToolEntry; className?: string }) {
  const s = toolStatus(tool);
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-2.5 py-0.5 text-[0.8125rem] font-medium text-foreground ${className}`}
    >
      {s.key === "live" ? (
        <span className="h-2 w-2 rounded-full bg-ok" aria-hidden />
      ) : (
        <span className="h-2 w-2 rounded-[2px] border border-muted" aria-hidden />
      )}
      {s.label}
    </span>
  );
}
