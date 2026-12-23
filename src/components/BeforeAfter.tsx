"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { ToolImage } from "@/lib/tools";

/** Drag-or-arrow-key comparison of the same screen before and after the UI
 *  overhaul. A native range input drives it, so it works with keyboard and
 *  screen readers; nothing animates on its own. */
export default function BeforeAfter({ before, after, label }: { before: ToolImage; after: ToolImage; label: string }) {
  const [pos, setPos] = useState(50);
  const id = useId();
  const w = after.width ?? 1600;
  const h = after.height ?? 1000;
  return (
    <figure className="m-0">
      <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2" style={{ aspectRatio: `${w} / ${h}` }}>
        <Image src={after.src} alt={after.alt} fill sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover object-top" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={before.src} alt={before.alt} fill sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover object-top" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-accent shadow-[0_0_0_1px_rgb(0_0_0/0.35)]" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent shadow-lg">
            ⇆
          </span>
        </div>
        <span aria-hidden className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-[0.8125rem] font-medium text-white">Before</span>
        <span aria-hidden className="absolute right-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-[0.8125rem] font-medium text-white">After</span>
        <label htmlFor={id} className="sr-only">
          Compare before and after: {label}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-valuetext={`${pos}% before shown`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="mt-2 text-sm text-muted">{label}. Drag, or use the arrow keys, to compare.</figcaption>
    </figure>
  );
}
