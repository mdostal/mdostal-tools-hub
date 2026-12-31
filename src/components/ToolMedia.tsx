import Image from "next/image";
import type { ToolEntry } from "@/lib/tools";
import ToolLogo from "./ToolLogo";

/** Hero media for a tool page, in priority order:
 *   1. video (16:9) with its poster -- plus videoVertical (9:16) on phones;
 *   2. the screenshot;
 *   3. the tool's mark on a quiet panel.
 *  Videos never autoplay and load nothing until played (preload="none"). */
export default function ToolMedia({ tool }: { tool: ToolEntry }) {
  const poster = tool.poster || tool.screenshot;
  const frame = "relative w-full overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-2 shadow-[var(--shadow-card)]";
  if (tool.video) {
    return (
      <>
        <div className={`${frame} aspect-video ${tool.videoVertical ? "hidden sm:block" : ""}`}>
          <video controls playsInline preload="none" poster={poster} className="h-full w-full object-cover" aria-label={`${tool.label} demo video`}>
            <source src={tool.video} />
          </video>
        </div>
        {tool.videoVertical && (
          <div className={`${frame} mx-auto aspect-[9/16] max-w-sm sm:hidden`}>
            <video controls playsInline preload="none" poster={poster} className="h-full w-full object-cover" aria-label={`${tool.label} demo video`}>
              <source src={tool.videoVertical} />
            </video>
          </div>
        )}
      </>
    );
  }
  if (poster) {
    return (
      <div className={`${frame} aspect-[16/10]`}>
        <Image src={poster} alt={(!tool.poster && tool.screenshotAlt) || `${tool.label} screenshot`} fill priority sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover object-top" />
      </div>
    );
  }
  return (
    <div className={`${frame} flex aspect-[16/7] items-center justify-center bg-[radial-gradient(circle_at_50%_40%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent_60%)]`}>
      <ToolLogo tool={tool} size={96} />
    </div>
  );
}
