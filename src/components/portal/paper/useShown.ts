"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Marks an element with `data-shown` while its page is on screen, for styles
 * that reach outside their own component. Next.js keeps a page mounted but
 * hidden after someone moves on, so the mark has to go when the page does.
 * Give the element the attribute as well, so that it is there from the start.
 */
export function useShown<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    node?.setAttribute("data-shown", "");
    return () => node?.removeAttribute("data-shown");
  }, []);
  return ref;
}
