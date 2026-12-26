"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { newest } from "@/lib/newest";

/**
 * Keeps on itself, as data-reading, which of the items in it (data-reads) is
 * being read. What stays in view beside them (data-stays) travels from the top
 * of this element to its foot as the page scrolls: how far it has come, of all
 * the way, is how far the reader has come. A mouse on an item goes before that.
 * The stylesheets do the rest; without scripts nothing is marked.
 */
export function Reading({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const stays = root?.querySelector("[data-stays]");
    if (!root || !stays) return;
    const names = [...root.querySelectorAll<HTMLElement>("[data-reads]")].map((item) => item.dataset.reads ?? "");
    let pointed: string | undefined;
    let frame = 0;

    const read = () => {
      frame = 0;
      const all = root.getBoundingClientRect();
      const now = stays.getBoundingClientRect();
      const way = Math.max(1, all.height - now.height);
      const at = Math.floor(((now.top - all.top) / way) * names.length);
      const begun = all.top < window.innerHeight * 0.6;
      root.dataset.reading = begun ? (pointed ?? names[Math.min(names.length - 1, Math.max(0, at))]) : "";
    };
    const soon = () => {
      frame ||= requestAnimationFrame(read);
    };
    const over = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointed = (event.target as Element).closest<HTMLElement>("[data-reads]")?.dataset.reads;
      soon();
    };
    const out = () => {
      pointed = undefined;
      soon();
    };

    // The page is only listened to while this is on screen.
    const observer = new IntersectionObserver((entries) => {
      if (newest(entries).isIntersecting) window.addEventListener("scroll", soon, { passive: true });
      else window.removeEventListener("scroll", soon);
      soon();
    });
    observer.observe(root);
    root.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", soon);
      root.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", out);
    };
  }, []);

  return (
    <div ref={ref} data-reading="" className={className}>
      {children}
    </div>
  );
}
