"use client";

import { useEffect } from "react";
import { reducedMotion, whenVisible } from "@/vendor/motion-kit.js";

/**
 * Staggered reveal for [data-reveal] elements that start BELOW the fold.
 * Nothing is hidden by the server markup: a card is only marked pending from
 * JS, only when motion is allowed, and only if it is not on screen yet, so
 * without JS, under reduced motion, or for anything above the fold, every
 * card simply shows. Cards revealed together are staggered by their order
 * in the grid (--reveal-i, capped in CSS).
 */
export default function RevealOnScroll() {
  useEffect(() => {
    if (reducedMotion()) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const stops: (() => void)[] = [];
    for (const el of els) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.classList.add("reveal-pending");
      stops.push(whenVisible(el, () => el.classList.add("reveal-in"), { threshold: 0.15 }));
    }
    return () => stops.forEach((stop) => stop());
  }, []);
  return null;
}
