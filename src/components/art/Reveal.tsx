"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Plays the drawings inside it when they scroll into view, once.
 *
 * The drawings are complete in the page as served. Only if this element is
 * still below the screen when the page becomes interactive is it "armed"
 * (held at its start state), so nothing ever flashes or stays hidden without
 * scripts. The attribute is set on the element directly: it is presentation
 * only, and it must survive re-renders.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol" | "figure" | "span";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || node.dataset.art === "play" || !("IntersectionObserver" in window)) return;

    if (node.dataset.art !== "armed") {
      const box = node.getBoundingClientRect();
      const onScreen = box.top < window.innerHeight && box.bottom > 0;
      if (onScreen) return;
      node.dataset.art = "armed";
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          node.dataset.art = "play";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    // The tag is one of a few plain elements; the ref type is the same for all of them.
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
