"use client";

import { useEffect } from "react";

/**
 * Marks the "On this page" chip of the section being read (aria-current), so
 * the sticky chip row doubles as a "you are here". A section counts as current
 * once its heading passes just under the sticky header and chip row. Pure state, no motion.
 */
export default function SectionSpy({ ids }: { ids: string[] }) {
  useEffect(() => {
    const links = new Map(ids.map((id) => [id, document.querySelector<HTMLAnchorElement>(`nav[aria-label="On this page"] a[href="#${id}"]`)]));
    const heads = ids.map((id) => document.getElementById(id)).filter((h): h is HTMLElement => Boolean(h));
    if (!heads.length || typeof IntersectionObserver !== "function") return;
    let current = "";
    const pick = () => {
      const line = 160; // header (56px) + chip row (61px) + a little reading room
      let id = "";
      for (const h of heads) if (h.getBoundingClientRect().top <= line) id = h.id;
      if (id === current) return;
      current = id;
      links.forEach((a, key) => (key === id ? a?.setAttribute("aria-current", "location") : a?.removeAttribute("aria-current")));
    };
    const io = new IntersectionObserver(pick, { rootMargin: "0px 0px -60% 0px", threshold: [0, 1] });
    heads.forEach((h) => io.observe(h));
    window.addEventListener("scroll", pick, { passive: true });
    pick();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", pick);
    };
  }, [ids]);
  return null;
}
