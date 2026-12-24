"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pointedTo } from "./site/questions/OpenOnTarget";

/** What people do to move through a page by themselves. */
const MOVES = ["wheel", "touchmove", "pointerdown", "keydown"] as const;

/** The place the address points to, once it can be seen. A page left behind stays in the document, hidden, with places of its own. */
function placeInView(): HTMLElement | undefined {
  const id = pointedTo(window.location.hash)?.id;
  if (!id) return undefined;
  const all = document.querySelectorAll<HTMLElement>(`#${CSS.escape(id)}`);
  return [...all].find((place) => place.getClientRects().length > 0);
}

/**
 * Goes to the place the address points to, now or as soon as it has arrived,
 * unless the reader moves first. `settled` hears of either. Returns what
 * breaks off the wait.
 */
function goToPlace(settled: () => void): () => void {
  const look = () => {
    const place = placeInView();
    if (!place) return;
    settle();
    place.scrollIntoView({ behavior: "instant" });
  };
  const arrivals = new MutationObserver(look);
  const patience = window.setTimeout(() => settle(), 10_000);
  const stop = () => {
    arrivals.disconnect();
    window.clearTimeout(patience);
    for (const move of MOVES) window.removeEventListener(move, settle);
  };
  const settle = () => {
    stop();
    settled();
  };

  for (const move of MOVES) window.addEventListener(move, settle, { passive: true });
  arrivals.observe(document.body, { childList: true, subtree: true, attributeFilter: ["hidden", "style"] });
  look();
  return stop;
}

/** Whether this window was opened at an address, and still stands where a page begins. */
function justOpened(): boolean {
  const [opened] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return opened?.type === "navigate" && window.scrollY === 0;
}

/**
 * What browsers and the router leave open about places on a page.
 *
 * The portals send the frame of a page first and its content a moment later.
 * By then both have given up on a place the address points to, so this goes
 * there when it arrives. Whoever goes back or reloads is left where they were.
 *
 * And a plain link to a place on the same page (a source, a heading, the start
 * of the content) leaves an entry in the browser's history that the router
 * knows nothing about. Coming back to it, the address would change and the
 * page would not. This lets the router write itself into each such entry.
 *
 * It reads the address, so it stands inside a Suspense boundary.
 */
export function PlacesRemembered() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);
  /** The page a link was just followed to. A step back or forward follows none. */
  const followed = useRef<string | null>(null);
  /** Whether this page has yet to go to its place. An effect can run again without a new page. */
  const due = useRef(false);

  useEffect(() => {
    if (last.current !== pathname) {
      const arrived = last.current === null ? justOpened() : followed.current === pathname;
      due.current = arrived && window.location.hash.length > 1;
      last.current = pathname;
      followed.current = null;
    }
    if (!due.current) return;
    return goToPlace(() => {
      due.current = false;
    });
  }, [pathname]);

  useEffect(() => {
    const remember = () => {
      if (window.history.state === null) window.history.replaceState(null, "", window.location.href);
    };
    const note = ({ target }: MouseEvent) => {
      const link = target instanceof Element ? target.closest("a") : null;
      if (link?.hash) followed.current = link.pathname;
    };
    window.addEventListener("hashchange", remember);
    document.addEventListener("click", note, true);
    return () => {
      window.removeEventListener("hashchange", remember);
      document.removeEventListener("click", note, true);
    };
  }, []);
  return null;
}
