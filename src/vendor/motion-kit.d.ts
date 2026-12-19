// Types for the parts of motion-kit.js this app uses (the kit itself is plain JS; see its header).
export function reducedMotion(): boolean;
export function whenVisible(el: Element, fn: () => void, opts?: { threshold?: number }): () => void;
export function themeWipe(
  apply: () => void,
  opts?: { from?: Event | Element | { x: number; y: number }; duration?: number; easing?: string },
): Promise<void>;
