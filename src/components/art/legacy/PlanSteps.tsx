import { cn } from "@/lib/cn";
import { Mark, loop, step } from "../primitives";
import { arrive } from "./motion";

/*
 * Each step starts two and a half places after the one before it: its mark
 * takes the first two, and the line onward leaves as the mark finishes.
 */
const place = (index: number, part: number) => index * 2.5 + part * 0.6;
const at = (index: number, part: number) => step(place(index, part));

/**
 * The four steps of making a Bitcoin plan with BitWill, one sign each, in the
 * order of `bitwill.steps` in src/content/legacy.ts:
 * two rings that meet (the introduction), one line that divides toward three
 * open ends (who receives what, still being decided), a slip with a signature
 * on it (signed by you), and a turning arrow around a tick (regular review).
 * They accompany each step's own words, so they carry no label.
 *
 * Motion: the marks draw one after another, joined by `StepLink`. Afterwards
 * only the review arrow keeps turning, very slowly.
 */
export function PlanStepMark({ index, className }: { index: number; className?: string }) {
  if (index === 0) {
    return (
      <Mark className={className}>
        <circle cx="18" cy="24" r="11" pathLength={1} className="art-draw" style={at(index, 0)} />
        <circle cx="30" cy="24" r="11" pathLength={1} className="art-draw" style={at(index, 1)} />
      </Mark>
    );
  }

  if (index === 1) {
    return (
      <Mark className={className}>
        <path d="M6 24h10" pathLength={1} className="art-draw" style={at(index, 0)} />
        <path
          d="M16 24c9 0 8-13 17-13h4M16 24h21M16 24c9 0 8 13 17 13h4"
          pathLength={1}
          className="art-draw"
          style={at(index, 1)}
        />
        <circle cx="40" cy="11" r="3" pathLength={1} className="art-draw" style={at(index, 2)} />
        <circle cx="40" cy="24" r="3" pathLength={1} className="art-draw" style={at(index, 2)} />
        <circle cx="40" cy="37" r="3" pathLength={1} className="art-draw" style={at(index, 2)} />
      </Mark>
    );
  }

  if (index === 2) {
    return (
      <Mark className={className}>
        <rect
          x="7"
          y="10"
          width="34"
          height="28"
          rx="2"
          pathLength={1}
          className="art-draw"
          style={at(index, 0)}
        />
        <path
          d="M13 17h14M13 22h8"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(index, 1)}
        />
        {/* A signature: one tall stroke, a run of small ones, a tail. */}
        <path
          d="M13 33c2.5-7.5 5-8 5-4.5s-2.5 4.5-1 4.5c2 0 2.5-4 4.5-4s.5 4 2.5 4s2.5-3 4.5-3s2 2.5 6 1.5"
          pathLength={1}
          className="art-draw"
          style={at(index, 2)}
        />
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <g className="art-turn" style={loop({ dur: 60 })}>
        {/* Keeps the turning group's box centred on the canvas. */}
        <circle cx="24" cy="24" r="18" stroke="none" />
        <path
          d="M33 13.3A14 14 0 1 1 19.2 10.8"
          pathLength={1}
          className="art-draw"
          style={arrive(place(index, 0))}
        />
        <path
          d="M14.4 9.5l4.8 1.3-2.9 4.1"
          pathLength={1}
          className="art-draw"
          style={arrive(place(index, 1))}
        />
      </g>
      <path d="M18.5 24.5l4 4 7-8.5" pathLength={1} className="art-draw" style={at(index, 2)} />
    </Mark>
  );
}

/**
 * The line from one step's mark to the next. It is drawn at one unit to one
 * pixel whatever length it is given: the canvas is longer than any row or
 * column on the page, anchored at its start, and the element cuts it off where
 * the next mark begins. Give the element its length with classes.
 */
export function StepLink({
  index,
  direction,
  className,
}: {
  /** The step the line leaves from. */
  index: number;
  direction: "across" | "down";
  className?: string;
}) {
  const across = direction === "across";
  return (
    <svg
      viewBox={across ? "0 0 320 48" : "0 0 48 640"}
      preserveAspectRatio={across ? "xMinYMid slice" : "xMidYMin slice"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={cn("art flex-none text-tide", across ? "h-12" : "w-12", className)}
    >
      <path
        d={across ? "M1 24h319" : "M24 1v639"}
        opacity="0.45"
        pathLength={1}
        className="art-draw"
        style={at(index, 3)}
      />
    </svg>
  );
}
