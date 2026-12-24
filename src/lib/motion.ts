"use client";

import { useSyncExternalStore } from "react";
import { STILL } from "./still";

/**
 * Whether the visitor has paused the site's motion. The answer lives on the
 * root element (data-still), where the stylesheet reads it, so every pause
 * control on a page agrees. The browser keeps it for the next page and the
 * next visit, see still.ts.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const read = () => document.documentElement.hasAttribute("data-still");
const readOnServer = () => false;

export function useStill(): [boolean, (still: boolean) => void] {
  const still = useSyncExternalStore(subscribe, read, readOnServer);
  return [
    still,
    (next) => {
      document.documentElement.toggleAttribute("data-still", next);
      listeners.forEach((listener) => listener());
      try {
        if (next) localStorage.setItem(STILL, "yes");
        else localStorage.removeItem(STILL);
      } catch {
        // A browser that keeps nothing still pauses, until the page is loaded again.
      }
    },
  ];
}
