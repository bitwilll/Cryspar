"use client";

import { useEffect } from "react";

/** What on this page an address points to. */
export function pointedTo(hash: string): HTMLElement | null {
  try {
    return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  } catch {
    // An address someone mistyped points to nothing.
    return null;
  }
}

/** The same, with the folded row that holds it, or is it. */
function find(hash: string) {
  const target = pointedTo(hash);
  return { target, row: target?.closest("details") ?? null };
}

/** Opens the row the address points to, or the one that holds what it points to. */
function openTarget() {
  const { target, row } = find(window.location.hash);
  if (!target || !row || row.open) return;
  row.open = true;
  // What it points to was hidden a moment ago, so the browser could not go there.
  if (target !== row) target.scrollIntoView();
}

/**
 * A link to one question (/questions#will-this-work) lands on a closed row,
 * and a citation mark on an entry in the folded list of sources. This opens
 * the row: when the page loads with such an address, when the address
 * changes, and when a link to it is followed, once or again. Without scripts
 * the row is still reached, just closed. Renders nothing.
 */
export function OpenOnTarget() {
  useEffect(() => {
    openTarget();

    const onClick = (event: MouseEvent) => {
      // A new tab, a new window, a download: the browser's own business.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== window.location.origin || link.pathname !== window.location.pathname) return;
      const { target, row } = find(link.hash);
      if (!target || !row) return;

      /*
       * These are the router's links, and unless it already holds a copy of
       * the page it asks the server for one before it moves, even within the
       * page. So the row opens here and the browser goes there by itself, as
       * it does without scripts: the entry is marked, and the keyboard goes
       * on from it.
       */
      event.preventDefault();
      row.open = true;
      if (link.hash !== window.location.hash) window.location.hash = link.hash;
      else target.scrollIntoView();
    };

    window.addEventListener("hashchange", openTarget);
    // Before the link hears of it.
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", openTarget);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
