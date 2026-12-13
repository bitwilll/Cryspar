"use client";

import { useEffect } from "react";

/** Opens the question row whose anchor is in the address, if it is one. */
function openTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (target instanceof HTMLDetailsElement) target.open = true;
}

/**
 * A link to one question (/questions#will-this-work) lands on a closed row.
 * This opens it: when the page loads with such an address, when the address
 * changes, and when a link to the row already in the address is followed
 * again. Without scripts the row is still reached, just closed. Renders
 * nothing.
 */
export function OpenOnTarget() {
  useEffect(() => {
    openTarget();
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.pathname !== window.location.pathname || !link.hash) return;
      // After the browser has followed the link and updated the address.
      window.requestAnimationFrame(openTarget);
    };
    window.addEventListener("hashchange", openTarget);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", openTarget);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
