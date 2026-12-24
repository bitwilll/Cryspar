"use client";

import { type RefObject, useLayoutEffect } from "react";

/**
 * For a sticky bar that grows when it has something to say. The sheet below
 * makes room for it, so that every line can still be scrolled to, and the
 * page moves by as much in the same moment, so that no word on screen does.
 * The bar's height is `--bar` meanwhile, for the line being written to keep
 * clear of.
 */
export function useSteadyPage(bar: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const node = bar.current;
    if (!node) return;
    const root = document.documentElement;
    let height = node.offsetHeight;
    // Remembered from before the change: a page that gets shorter may have moved already.
    let at = window.scrollY;
    const onScroll = () => {
      at = window.scrollY;
    };
    const watcher = new ResizeObserver(() => {
      const next = node.offsetHeight;
      root.style.setProperty("--bar", `${next}px`);
      if (next === height) return;
      window.scrollTo({ top: at + next - height, behavior: "instant" });
      height = next;
    });
    watcher.observe(node);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      watcher.disconnect();
      window.removeEventListener("scroll", onScroll);
      root.style.removeProperty("--bar");
    };
  }, [bar]);
}
