"use client";

import { useStill } from "@/lib/motion";

/**
 * Lets anyone still the page. The water and the drawings move for as long as
 * the page is open, so there has to be a way to stop them that does not depend
 * on a system setting. `MotionToggle` is the round control on the hero;
 * `MotionSwitch` is the same control in words, in the footer of every page.
 */
export function MotionToggle() {
  const [still, setStill] = useStill();

  return (
    <button
      type="button"
      onClick={() => setStill(!still)}
      className="absolute right-5 bottom-5 z-10 inline-flex size-11 items-center justify-center rounded-full bg-white/55 text-abyss/75 ring-1 ring-abyss/25 transition-colors ring-inset hover:bg-white/85 hover:text-abyss motion-reduce:hidden noscript:hidden print:hidden sm:right-8 sm:bottom-7"
    >
      <span className="sr-only">{still ? "Play motion on this site" : "Pause motion on this site"}</span>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-3.5">
        {still ? <path d="M4.5 2.8v10.4L13 8z" /> : <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" />}
      </svg>
    </button>
  );
}

export function MotionSwitch() {
  const [still, setStill] = useStill();

  return (
    <button
      type="button"
      onClick={() => setStill(!still)}
      className="type-small inline-flex min-h-11 items-center gap-2 rounded-md text-abyss decoration-tide/50 underline-offset-4 hover:underline motion-reduce:hidden noscript:hidden print:hidden"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-3 text-tide">
        {still ? <path d="M4.5 2.8v10.4L13 8z" /> : <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" />}
      </svg>
      {still ? "Play motion" : "Pause motion"}
    </button>
  );
}
