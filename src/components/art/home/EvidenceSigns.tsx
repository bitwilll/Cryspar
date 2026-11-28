import { useId, type CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";
import { arrive } from "./timing";

/**
 * The two signs at the head of the evidence ledger. They are the same span
 * drawn twice, on the same 320 x 72 canvas, so the columns can be compared at
 * a glance.
 *
 * - Established: one unbroken line from a post to a post, on firm ground.
 *   The result has been carried all the way across.
 * - Unknown: the same line leaves the same post in dashes and gives out in
 *   the open, where the ground has turned to dashes too. There is no far post.
 *
 * They sit above the column headings and repeat them, so they carry no label.
 *
 * Motion: the established span draws itself across, its far post and its wash
 * arrive as it lands, and then it stays still, as a settled thing does. The
 * open span never settles: its dashes keep travelling outward along the line.
 */

/* The span is part of one circle: chord 264, rise 40, centre (160, 251.8). */
const SPAN = "M28 54A237.8 237.8 0 0 1 292 54";
/* The same circle, given up a little past its highest point. */
const OPEN_SPAN = "M28 54A237.8 237.8 0 0 1 232 25";

export function EstablishedSign({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 0 320 72" className={className}>
      {/* The wash under the span rests on the ground, between the posts. */}
      <path
        d={`${SPAN}L288 58H32z`}
        stroke="none"
        className="art-fade fill-haze"
        style={arrive(10, 0.9)}
      />
      <path
        d="M6 58h18M32 58h256M296 58h18"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <circle cx="28" cy="58" r="4" pathLength={1} className="art-draw" style={step(1)} />
      <path
        d={SPAN}
        pathLength={1}
        className="art-draw"
        style={{ ...step(2), "--art-dur": "1.8s" } as CSSProperties}
      />
      <circle
        cx="292"
        cy="58"
        r="4"
        pathLength={1}
        className="art-draw"
        style={arrive(10, 0.9)}
      />
    </Plate>
  );
}

export function UnknownSign({ className }: { className?: string }) {
  const fade = useId();
  return (
    <Plate viewBox="0 0 320 72" className={className}>
      <defs>
        {/* The one pen, running out of ink: the same colour, less and less of it. */}
        <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="232" y2="0">
          <stop offset="0" stopColor="currentColor" />
          <stop offset="0.45" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d="M6 58h18M32 58h64" opacity="0.55" pathLength={1} className="art-draw" style={step(0)} />
      <path
        d="M106 58h208"
        opacity="0.3"
        strokeDasharray="2 8"
        className="art-fade"
        style={step(2)}
      />
      <circle cx="28" cy="58" r="4" pathLength={1} className="art-draw" style={step(1)} />
      <g className="art-fade" style={step(3)}>
        <path
          d={OPEN_SPAN}
          stroke={`url(#${fade})`}
          strokeDasharray="3 9"
          className="art-flow"
          style={loop({ dur: 7 })}
        />
      </g>
    </Plate>
  );
}
