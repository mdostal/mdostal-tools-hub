import type { OpenKind } from "@/lib/routes";

/** What the Open link (/<mount>/) says, by what it opens (src/lib/routes.ts).
 *  null: nothing to open (private source), so no Open link is shown; the
 *  route itself still lands on the tool's About page. */
export function openLabel(kind: OpenKind | undefined): string | null {
  switch (kind) {
    case "app":
      return "Open app";
    case "site":
      return "Open site / download";
    case "repo":
      return "Open on GitHub";
    default:
      return null;
  }
}
