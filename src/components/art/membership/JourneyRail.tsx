import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Mark, loop, step } from "../primitives";

/**
 * The joining path, drawn one step at a time: a ring for each step and a
 * line that runs down from it to the next. The page lays these out beside
 * the numbered list; the numbers themselves stay in the list.
 *
 * Motion: rings and lines draw in order from the first step to the last.
 * Dashes then travel down the line, and around the last ring, because the
 * annual review comes round every year.
 */

/** Circumference of 168, so that "3 9" dashes meet without a seam. */
const ORBIT = 26.738;

/** Lines and travelling dashes arrive quickly, so the whole path is drawn in about 2.5 seconds. */
const BRIEF = { "--art-dur": "0.9s" } as CSSProperties;

/** A step on the path. The last step takes `returning`. */
export function JourneyRing({
  order = 0,
  returning = false,
  className,
}: {
  order?: number;
  /** The step that repeats: dashes circle the ring. */
  returning?: boolean;
  className?: string;
}) {
  return (
    <Mark className={cn("overflow-visible", className)}>
      <circle
        cx="24"
        cy="24"
        r="21"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(order)}
      />
      <circle cx="24" cy="24" r="21" pathLength={1} className="art-draw" style={step(order)} />
      {returning ? (
        <g className="art-fade" style={{ ...step(order + 5), ...BRIEF }}>
          <circle
            cx="24"
            cy="24"
            r={ORBIT}
            strokeDasharray="3 9"
            className="art-flow"
            style={loop({ dur: 5 })}
          />
        </g>
      ) : null}
    </Mark>
  );
}

/**
 * The line from one step to the next. It fills whatever height its parent
 * gives it, so it has no viewBox: one unit is one pixel.
 */
export function JourneyLine({ order = 0, className }: { order?: number; className?: string }) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={cn("art block h-full w-12 text-tide", className)}
    >
      <line
        x1="24"
        y1="1"
        x2="24"
        y2="100%"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={{ ...step(order), ...BRIEF }}
      />
      <g className="art-fade" style={{ ...step(order + 5), ...BRIEF }}>
        <line
          x1="24"
          y1="1"
          x2="24"
          y2="100%"
          strokeDasharray="3 9"
          className="art-flow"
          style={loop({ dur: 4 })}
        />
      </g>
    </svg>
  );
}
