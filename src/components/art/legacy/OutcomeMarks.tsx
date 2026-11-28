import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";
import { arrive } from "./motion";

/**
 * One sign for each of the three outcomes, in the order of `outcomes` in
 * src/content/legacy.ts. They accompany each outcome's heading, so they carry
 * no label.
 *
 * - Never revived: one line divides and reaches three ends. Every end is
 *   filled in: this is the outcome the plan can be sure of.
 * - Revived: the closed box, and a broken line toward an empty ring. The box
 *   is the reserve that waits; the broken line and the empty ring are what has
 *   never been tested. Nothing is shown arriving or opening.
 * - A company no longer exists: a line runs from one point to another, past a
 *   place that is only an outline. The line is whole; the outline is not.
 *
 * Motion: the three draw one after another. Then the empty ring and the
 * outline keep breathing, because they are the uncertain parts.
 */
export function OutcomeMark({ index, className }: { index: number; className?: string }) {
  const place = (part: number) => index * 2.5 + part * 0.8;
  const at = (part: number) => step(place(part));
  const uncertain = (delay: number) =>
    ({ ...loop({ dur: 8, delay }), "--art-low": 0.45, "--art-high": 1 }) as CSSProperties;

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
        {/*
          Untested: the line does not join, and its end is the same size as the
          ends in the signs either side of this one, but empty.
        */}
        <path d="M26.5 24h8" strokeDasharray="2 4" className="art-fade" style={at(2)} />
        <g className="art-breathe" style={uncertain(0)}>
          <circle
            cx="41.5"
            cy="24"
            r="3.5"
            pathLength={1}
            className="art-draw"
            style={arrive(place(3))}
          />
        </g>
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <g className="art-breathe" style={uncertain(-4)}>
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
