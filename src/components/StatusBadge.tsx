import type { ToolEntry } from "@/lib/tools";

export function toolStatus(tool: ToolEntry): { key: "live" | "pages" | "cli" | "source" | "private"; label: string } {
  if (tool.liveUrl) return { key: "live", label: "Live app" };
  if (!tool.repoUrl && !tool.pagesUrl) return { key: "private", label: "Private beta" };
  if (tool.pagesUrl) return { key: "pages", label: tool.status === "cli" ? "CLI + site" : "Site + source" };
  if (tool.status === "cli") return { key: "cli", label: "CLI" };
  return { key: "source", label: "Source only" };
}

/** Status pill. Shape + text carry the meaning, not colour alone. */
export default function StatusBadge({ tool, className = "" }: { tool: ToolEntry; className?: string }) {
  const s = toolStatus(tool);
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-foreground ${className}`}
    >
      {s.key === "live" ? (
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full rounded-full bg-ok opacity-60 motion-safe:animate-ping [animation-duration:2.4s]" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
        </span>
      ) : (
        <span className="h-2 w-2 rounded-[2px] border border-muted" aria-hidden />
      )}
      {s.label}
    </span>
  );
}
