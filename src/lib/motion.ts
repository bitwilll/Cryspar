"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the visitor has paused the site's motion. The answer lives on the
 * root element (data-still), where the stylesheet reads it, so every pause
 * control on a page agrees and the choice survives moving between pages.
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
    },
  ];
}
