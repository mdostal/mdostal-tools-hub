"use client";

import { useEffect } from "react";
import { imageViewer } from "@/vendor/motion-kit.js";

/**
 * Opens the tool page's gallery pictures (links marked data-mk-viewer) in the
 * motion kit's image viewer: the picture springs out of its thumbnail (the
 * owner's "spring zoom" pick), arrows/swipe move through the gallery, Esc or
 * the close button returns focus to the thumbnail. Under reduced motion it
 * opens and closes at once. Without JS the links simply open the image file.
 */
export default function GalleryViewer() {
  useEffect(() => {
    const viewer = imageViewer(document, { selector: "a[data-mk-viewer]", open: "spring", label: "Screenshot viewer" });
    return () => viewer.destroy();
  }, []);
  return null;
}
