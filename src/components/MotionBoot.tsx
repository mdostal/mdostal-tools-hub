"use client";

import { useEffect } from "react";
import { navProgress } from "@/vendor/motion-kit.js";

/**
 * Site-wide motion that needs JS: the navigation line (motion kit navProgress),
 * a 2px accent line across the top that shows only when a page takes longer
 * than 120ms to arrive, and goes when it does. Under reduced motion it still
 * appears, without growing. The title morph itself runs from the
 * render-blocking script in layout.tsx (it must catch pagereveal).
 */
let started = false;
export default function MotionBoot() {
  useEffect(() => {
    if (started) return;
    started = true;
    navProgress({ delay: 120 });
  }, []);
  return null;
}
