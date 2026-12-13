import type { CSSProperties } from "react";
import { Mark, Onward, loop, step } from "../primitives";
import { arrive } from "./motion";

/**
 * One sign for each of the three cases the plan holds through. Indexes 0 and
 * 1 are the two futures, in the order of `futures.cases` in
 * src/content/legacy.ts; index 2 is `companies`, shown under who holds what.
 * They accompany each case's heading, so they carry no label.
 *
 * - If revival never becomes possible: one line divides and reaches three
 *   ends, each filled in. This is what the plan secures first, in either
 *   future: the people it provides for.
 * - If revival becomes possible: the closed box, and a line still being
 *   drawn toward open sky. The box is the reserve that waits. Nothing is
 *   shown arriving or opening, and nothing comes back along the line. There
 *   is no dawn here: dawn never pictures an outcome, and none of the three
 *   signs is warmer than the others.
 * - If a company no longer exists: a line runs whole from one point to the
 *   next, past a place that is only an outline. The plan does not pass
 *   through the outline, so it does not depend on it.
 *
 * Motion: each draws in its turn. Then the dashes from the reserve keep
 * travelling out toward open sky, and the outline of the company comes and
 * goes while the line stays whole.
 */
export function OutcomeMark({ index, className }: { index: number; className?: string }) {
  const place = (part: number) => index * 2.5 + part * 0.8;
  const at = (part: number) => step(place(part));

  if (index === 0) {
    return (
      <Mark className={className}>
        <path d="M4 24h12" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M16 24c9 0 8-13 17-13h4M16 24h21M16 24c9 0 8 13 17 13h4"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <g stroke="none" className="fill-tide">
          <circle cx="40" cy="11" r="3.5" className="art-rise" style={at(2)} />
          <circle cx="40" cy="24" r="3.5" className="art-rise" style={at(2.5)} />
          <circle cx="40" cy="37" r="3.5" className="art-rise" style={at(3)} />
        </g>
      </Mark>
    );
  }

  if (index === 1) {
    return (
      <Mark className={className}>
        {/* The reserve: the same closed box as its sign in the list of parts. */}
        <path
          d="M3 33.5V16A1.5 1.5 0 0 1 4.5 14.5h17A1.5 1.5 0 0 1 23 16v17.5z"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path d="M3 21.5h20M13 21.5v4.5" pathLength={1} className="art-draw" style={at(1)} />
        {/* A line still being drawn, out toward open sky. */}
        <Onward d="M26.5 24H46" order={place(2)} dur={5} />
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <g
        className="art-breathe"
        style={{ ...loop({ dur: 8, delay: -4 }), "--art-low": 0.45, "--art-high": 1 } as CSSProperties}
      >
        <circle
          cx="24"
          cy="24"
          r="11"
          pathLength={22}
          strokeDasharray="0.8 1.2"
          className="art-fade"
          style={arrive(place(2))}
        />
      </g>
      <path d="M9.5 24h29" pathLength={1} className="art-draw" style={at(0)} />
      <g stroke="none" className="fill-tide">
        <circle cx="6.5" cy="24" r="3.5" className="art-fade" style={at(0)} />
        <circle cx="41.5" cy="24" r="3.5" className="art-rise" style={at(1)} />
      </g>
    </Mark>
  );
}
