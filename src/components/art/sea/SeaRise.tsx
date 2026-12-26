"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { newest } from "@/lib/newest";
import { SeaScene } from "./SeaScene";

/** How much of the scene is on screen when its sun begins to rise. */
const RISES_AT = 0.45;

/**
 * SeaScene with a sunrise: the sun comes up when the visitor reaches it, once.
 *
 * The scene is served with its sun already risen. Only if it still lies below
 * the screen when the page becomes interactive is the sun held low, so nothing
 * waits on scripts and nothing sets before anyone's eyes. With reduced motion
 * it is simply up. How long it takes is --sun-move, as for any sun that moves.
 */
export function SeaRise({ className, sunLift = 0.8, warmth = 0.7, ...scene }: ComponentProps<typeof SeaScene>) {
  const box = useRef<HTMLDivElement>(null);
  const [low, setLow] = useState(false);

  useEffect(() => {
    const node = box.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let held = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const { intersectionRatio, boundingClientRect } = newest(entries);
        const { top } = boundingClientRect;
        if (!held && top >= window.innerHeight) {
          held = true;
          setLow(true);
        } else if (intersectionRatio >= RISES_AT || top < 0) {
          // Well on screen; or its upper part is already past, for whoever jumps to the end of the page.
          setLow(false);
          observer.disconnect();
        }
      },
      { threshold: [0, RISES_AT] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={className}>
      <SeaScene
        {...scene}
        className="absolute inset-0"
        sunLift={low ? 0.02 : sunLift}
        warmth={low ? 0.3 : warmth}
      />
    </div>
  );
}
