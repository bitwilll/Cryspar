"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False in the page as it is served, true once it can answer to a hand. Without scripts it stays false. */
export function useLive(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
