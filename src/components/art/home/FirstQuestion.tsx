import type { CSSProperties } from "react";
import { Plate, Ripples, loop, step } from "../primitives";
import { arrive } from "./timing";

/**
 * A question, asked of still water: one pen stroke bends over the horizon, and
 * its point hangs just above the surface, which answers with rings. It stands
 * beside the heading of the questions and repeats it, so it carries no label.
 *
 * The canvas is 320 x 220 with the horizon at y = 150. The stroke, its point
 * and the rings share the centre line, x = 160.
 *
 * Motion: the horizon draws, then the stroke, then the point settles in. The
 * point stays suspended and the rings keep widening under it.
 */
export function FirstQuestion({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 0 320 220" className={className}>
      <path d="M0 150h320" opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />

      {/* Level light on the water, clear of the rings. */}
      <path
        d="M22 170h40M264 166h34M250 200h44"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(4)}
      />

      <Ripples cx={160} cy={179} rings={3} size={0.9} />

      <path
        d="M128 60C128 17 192 17 192 57C192 87 160 84 160 111"
        pathLength={1}
        className="art-draw"
        style={{ ...step(2), "--art-dur": "1.8s" } as CSSProperties}
      />

      <g className="art-float" style={loop({ dur: 10 })}>
        <circle
          cx="160"
          cy="131"
          r="6.5"
          stroke="none"
          className="art-rise fill-dawn"
          style={arrive(8, 0.9)}
        />
        <circle
          cx="160"
          cy="131"
          r="6.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={arrive(8, 1.2)}
        />
      </g>
    </Plate>
  );
}
