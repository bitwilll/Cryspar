import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

/**
 * One sign for each of the four open problems on the science page, in the
 * order they appear in src/content/science.ts. They accompany each problem's
 * title, so they are decorative and carry no label.
 *
 * Each shows the thing that is missing, never the thing achieved: every mark
 * keeps one part dashed or broken, because none of this exists today.
 */
export function ProblemMark({ index, className }: { index: number; className?: string }) {
  if (index === 0) {
    /*
     * Rewarming at human scale: warmth shown at a small scale, inside the
     * outline of a far larger one it has not filled. A ring of warmth keeps
     * widening from the middle and fades before it reaches the edge.
     */
    return (
      <Mark className={className}>
        <circle
          cx="24"
          cy="24"
          r="18"
          opacity="0.55"
          strokeDasharray="2.5 4.5"
          className="art-fade"
          style={step(0)}
        />
        <circle
          cx="24"
          cy="24"
          r="10"
          opacity="0.55"
          className="art-ripple"
          style={{ ...loop({ dur: 7 }), "--art-rest": 0 } as CSSProperties}
        />
        <circle cx="24" cy="24" r="5" stroke="none" className="art-fade fill-dawn" style={step(3)} />
        <circle
          cx="24"
          cy="24"
          r="5"
          transform="rotate(-90 24 24)"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
      </Mark>
    );
  }

  if (index === 1) {
    /*
     * Removing cryoprotectant: a vessel with the chemical in it. The dots
     * keep travelling along the vessel and out of it, the way a washout by
     * perfusion carries a solution through the body's own blood vessels.
     */
    return (
      <Mark className={className}>
        <path
          d="M2 24C17 24 19 11 46 11"
          pathLength={1}
          className="art-draw"
          style={step(0)}
        />
        <path
          d="M2 38C17 38 19 25 46 25"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
        <g className="art-fade" opacity="0.55" style={step(3)}>
          <path
            d="M2 31C17 31 19 18 46 18"
            strokeWidth="3.2"
            strokeDasharray="0 8"
            className="art-flow"
            style={loop({ dur: 9 })}
          />
        </g>
      </Mark>
    );
  }

  if (index === 2) {
    /*
     * Repair at the scale of cells: one cell, split by a fracture. The
     * fracture is the part that keeps drawing the eye.
     */
    return (
      <Mark className={className}>
        <path
          d="M22 7.1A17 17 0 0 0 18 39.9"
          pathLength={1}
          className="art-draw"
          style={step(0)}
        />
        <path
          d="M30 8.1A17 17 0 0 1 26 40.9"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
        <g className="art-breathe" style={{ ...loop({ dur: 8 }), "--art-low": 0.45 } as CSSProperties}>
          <path
            d="M27.5 5l-3.5 7 3 3.5-4.5 6 3.5 4-4 5.5 2 4-3 8"
            pathLength={1}
            className="art-draw"
            style={step(2)}
          />
        </g>
      </Mark>
    );
  }

  /*
   * A way to tell if it worked: a gauge with its scale drawn and no reading.
   * The needle is only dashed in, and it comes and goes.
   */
  return (
    <Mark className={className}>
      <path d="M8.4 37a18 18 0 1 1 31.2 0" pathLength={1} className="art-draw" style={step(0)} />
      <path
        d="M6 28h4M24 10v4M42 28h-4"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />
      <circle cx="24" cy="28" r="2" stroke="none" fill="currentColor" className="art-fade" style={step(2)} />
      <g className="art-breathe" style={{ ...loop({ dur: 7 }), "--art-low": 0.15 } as CSSProperties}>
        <path d="M24 28l7-11.5" strokeDasharray="2 3.5" className="art-fade" style={step(3)} />
      </g>
    </Mark>
  );
}
