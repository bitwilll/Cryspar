"use client";

import { type RefObject, useRef, useSyncExternalStore } from "react";
import { useOnHide } from "@/components/portal/controls";

/*
 * What a list shows and what is open in it, kept in the address: it survives a
 * reload, can be sent to a colleague, and on a phone the way back is Back.
 * Only ids and states go there, never a name.
 */

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

/** The query of the address while it shows `page`. Until then, the one the page was asked for with. */
export function useQuery(page: string, arrived: string): URLSearchParams {
  const query = useSyncExternalStore(
    subscribe,
    () => (window.location.pathname === page ? window.location.search : arrived),
    () => arrived,
  );
  return new URLSearchParams(query);
}

/** Changes parts of the query; null takes one out. As a `step`, Back undoes it. */
export function setQuery(change: Record<string, string | null>, step = false) {
  const query = new URLSearchParams(window.location.search);
  for (const [name, value] of Object.entries(change)) {
    if (value === null) query.delete(name);
    else query.set(name, value);
  }
  const address = query.size > 0 ? `?${query}` : window.location.pathname;
  window.history[step ? "pushState" : "replaceState"](null, "", address);
  for (const listener of listeners) listener();
}

/** Whether the address still says that this one is open. */
export function isOpen(id: string): boolean {
  return new URLSearchParams(window.location.search).get("open") === id;
}

/**
 * Whether what is open was reached from the list, one step of the browser's
 * history ago. The way back to the list is then that step back.
 */
export function useStepped(): RefObject<boolean> {
  const stepped = useRef(false);
  // The page stays alive while another one is shown. Whoever returns may have come by another way.
  useOnHide(() => {
    stepped.current = false;
  });
  return stepped;
}

export function stepBack(then: () => void) {
  window.addEventListener("popstate", then, { once: true });
  window.history.back();
}
