import type { CSSProperties } from "react";
import { Plate, Ripples, step } from "../primitives";

/**
 * The site's own scene with its subject missing: a level horizon, and only a
 * dashed outline where the sun would sit. For the page that is not there.
 * Decorative, so it carries no label.
 *
 * Motion: the horizon draws, the outline of the missing sun appears and its
 * dashes travel slowly round it, and ripples keep widening on the empty water
 * beneath.
 */
export function EmptyHorizon({ className, play }: { className?: string; play?: boolean }) {
  return (
    <Plate className={className} play={play}>
      <path d="M0 150h400" opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />

      {/* Where the sun is on every other page. */}
      <g opacity="0.75" className="art-fade" style={step(4)}>
        <path
          d="M214 150a42 42 0 0 1 84 0"
          strokeDasharray="4 8"
          className="art-flow"
          style={{ "--art-dur": "16s" } as CSSProperties}
        />
      </g>

      {/* One high, thin band of cloud, so the sky is not blank. */}
      <path
        d="M40 70h82M68 82h118"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(3)}
      />

      <Ripples cx={256} cy={212} rings={3} size={0.9} />
    </Plate>
  );
}
