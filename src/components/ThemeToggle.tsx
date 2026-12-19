"use client";

import { useState, useSyncExternalStore } from "react";
import { themeWipe } from "@/vendor/motion-kit.js";
import { THEME_KEY } from "@/lib/theme";
const ORDER = ["auto", "light", "dark"] as const;
type Mode = (typeof ORDER)[number];

const current = (): Mode => {
  const t = document.documentElement.getAttribute("data-theme");
  return t === "light" || t === "dark" ? t : "auto";
};

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/**
 * Cycles auto -> light -> dark. The theme lives on <html data-theme>; the new
 * one spreads from the click point (or from the button's centre for Enter or
 * Space) through the motion-kit's themeWipe, and simply switches under reduced
 * motion or without View Transitions.
 */
export default function ThemeToggle() {
  // The theme lives on <html>, outside React: subscribe to that attribute.
  const mode = useSyncExternalStore(subscribe, current, () => "auto" as Mode);
  const [announcement, setAnnouncement] = useState("");

  const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = ORDER[(ORDER.indexOf(current()) + 1) % ORDER.length];
    const root = document.documentElement;
    // apply must change the theme synchronously: the wipe snapshots before and after it.
    themeWipe(() => (next === "auto" ? root.removeAttribute("data-theme") : root.setAttribute("data-theme", next)), {
      from: event.nativeEvent,
    });
    try {
      if (next === "auto") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {}
    setAnnouncement(`Colour theme set to ${next}${next === "auto" ? ", following your system" : ""}`);
  };

  return (
    <>
    <button
      type="button"
      onClick={onClick}
      aria-label={`Colour theme: ${mode}. Change theme`}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2.5 text-sm text-muted transition-colors hover:text-foreground"
    >
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden focusable="false">
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
      </svg>
      <span className="hidden sm:inline">Theme: {mode}</span>
    </button>
    <span role="status" aria-live="polite" className="sr-only">
      {announcement}
    </span>
    </>
  );
}
