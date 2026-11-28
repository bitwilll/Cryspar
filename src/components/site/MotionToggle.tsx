"use client";

import { useState } from "react";

/**
 * Lets anyone still the water. The hero's light moves for as long as the page
 * is open, so there has to be a way to stop it that does not depend on a
 * system setting.
 */
export function MotionToggle() {
  const [still, setStill] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        const next = !still;
        setStill(next);
        document.documentElement.toggleAttribute("data-still", next);
      }}
      className="absolute right-5 bottom-5 z-10 inline-flex size-11 items-center justify-center rounded-full bg-white/55 text-abyss/75 ring-1 ring-abyss/25 transition-colors ring-inset hover:bg-white/85 hover:text-abyss motion-reduce:hidden sm:right-8 sm:bottom-7"
    >
      <span className="sr-only">{still ? "Play the water animation" : "Pause the water animation"}</span>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-3.5">
        {still ? <path d="M4.5 2.8v10.4L13 8z" /> : <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" />}
      </svg>
    </button>
  );
}
