import Image from "next/image";
import type { ToolEntry } from "@/lib/tools";

/** The tool's own mark: local SVG logo, else the Sanity icon, else a monogram
 *  tile -- never an empty box. Decorative (the name is always next to it). */
export default function ToolLogo({ tool, size = 40, className = "" }: { tool: ToolEntry; size?: number; className?: string }) {
  const box = `shrink-0 overflow-hidden rounded-[22%] border border-border bg-surface-2 ${className}`;
  if (tool.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static SVG, no optimizer needed. Padding in px: a % padding resolves against the card's width, not the mark's.
      <img src={tool.logo} alt="" width={size} height={size} className={`${box} object-contain`} style={{ width: size, height: size, padding: Math.round(size * 0.12) }} />
    );
  }
  if (tool.icon) {
    return <Image src={tool.icon} alt="" width={size} height={size} className={`${box} object-cover`} style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden
      className={`${box} flex items-center justify-center font-mono font-semibold text-accent-text`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {tool.label.charAt(0)}
    </span>
  );
}
