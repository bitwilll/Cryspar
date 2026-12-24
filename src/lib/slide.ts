"use client";

import { useRef } from "react";

/**
 * For a slider on a page that scrolls. A browser may move a slider the moment
 * a thumb comes down on it, even when the thumb only meant to scroll past; it
 * then gives the touch to the page, and keeps the new value. This puts back
 * what was there. Spread it onto the input.
 */
export function useScrollPast<T>(read: () => T, putBack: (before: T) => void) {
  const held = useRef<{ before: T } | null>(null);
  return {
    onPointerDown() {
      held.current = { before: read() };
    },
    // Sent when the page takes the touch over, and never at the end of a real slide.
    onPointerCancel() {
      const last = held.current;
      held.current = null;
      if (last) putBack(last.before);
    },
  };
}
