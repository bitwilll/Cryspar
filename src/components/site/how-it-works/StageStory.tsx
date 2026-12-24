"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { formatTemperature } from "@/lib/format";
import { useStill } from "@/lib/motion";
import css from "./StageStory.module.css";

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const smooth = (from: number, to: number, value: number) => {
  const at = clamp((value - from) / (to - from), 0, 1);
  return at * at * (3 - 2 * at);
};

/**
 * Keeps one picture of the body on the screen while the words pass, and
 * carries it from one stage to the next with the scroll: the pictures fade
 * into each other, and the reading falls between them. After the last picture
 * comes one more beat, in which the parts of the vessel are named.
 *
 * `children` are the beats, each complete with its own picture (`css.own`)
 * and marked data-stop with its temperature. `picture` is the one that stays;
 * it is only shown while the page may move. With reduced motion, with the
 * site's motion paused or without scripts, the beats are read as served.
 */
export function StageStory({ picture, children }: { picture: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [still] = useStill();

  useEffect(() => {
    const node = root.current;
    const stay = node?.querySelector<HTMLElement>(`.${css.stay}`);
    const reading = stay?.querySelector<HTMLElement>("[data-reading]");
    const water = node?.closest("section");
    if (!node || !stay || !reading || !water || still) return;

    const shown = stay.querySelector<HTMLElement>("[data-picture]");
    const frames = Array.from(stay.querySelectorAll<HTMLElement>("img"));
    const last = frames.length - 1;
    const beats = Array.from(node.querySelectorAll<HTMLElement>("[data-stop]"));
    const stops = beats.map((beat) => Number(beat.dataset.stop));
    const words = beats.map((beat) => beat.querySelector<HTMLElement>("[data-words]") ?? beat);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 64rem)");
    let frame = 0;

    function draw() {
      frame = 0;
      if (!node || !stay || !reading || !water || !shown) return;
      const sea = water.getBoundingClientRect();
      if (sea.bottom < -200 || sea.top > window.innerHeight + 200) return;

      // Where the eye reads: the middle of the screen, or of what the picture leaves of it on a phone.
      const covered = wide.matches ? 0 : stay.offsetHeight;
      const eye = covered + (window.innerHeight - covered) * 0.5;
      const middles = words.map((block) => {
        const box = block.getBoundingClientRect();
        return box.top + box.height / 2;
      });

      let at = 0;
      for (let index = 0; index < middles.length - 1; index += 1) {
        const between = (eye - middles[index]) / (middles[index + 1] - middles[index]);
        if (between > 0) at = index + smooth(0.3, 0.72, between);
      }

      const from = Math.floor(at);
      const into = at - from;
      frames.forEach((image, index) => {
        // The next picture comes up over this one, which only then leaves. The last one stays.
        const leaving = index === last ? 0 : smooth(0.55, 1, into);
        const opacity = index === Math.min(from, last) ? 1 - leaving : index === from + 1 ? into : 0;
        image.style.opacity = opacity.toFixed(3);
      });
      shown.style.setProperty("--parts", clamp(at - last, 0, 1).toFixed(3));

      const celsius = stops[from] + ((stops[from + 1] ?? stops[from]) - stops[from]) * into;
      const told = formatTemperature(celsius);
      if (reading.textContent !== told) reading.textContent = told;
      shown.style.setProperty("--at", ((stops[0] - celsius) / (stops[0] - stops[last])).toFixed(4));

      // Phones: the water behind the picture is the section's own, at the same depth.
      const top = stay.getBoundingClientRect().top;
      stay.style.setProperty("--water-h", `${sea.height}px`);
      stay.style.setProperty("--water-y", `${top - sea.top}px`);
      stay.style.setProperty("--covered", (1 - clamp(top / 90, 0, 1)).toFixed(3));
    }

    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    function settle() {
      node?.toggleAttribute("data-live", !reduced.matches);
      ask();
    }

    settle();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    reduced.addEventListener("change", settle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      reduced.removeEventListener("change", settle);
      node.removeAttribute("data-live");
    };
  }, [still]);

  return (
    <div ref={root} className={css.story}>
      {children}
      <div className={css.track} aria-hidden="true">
        <div className={css.stay}>{picture}</div>
      </div>
    </div>
  );
}
