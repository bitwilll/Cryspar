import { useId } from "react";
import { Glints, Plate, Ripples, Sun, loop, step } from "./primitives";

/**
 * The site's signature scene: a low sun on a level horizon, its light on the
 * water, and one set of ripples. Decorative, so it carries no label.
 *
 * Motion: the horizon draws first, the sun arrives, its light shimmers on the
 * water, the clouds drift and the ripples keep widening.
 */
export function StillWater({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height="150" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${sky})`}>
        <Sun cx={262} cy={150} r={42} order={3} />
        <path
          d="M220 150a42 42 0 0 1 84 0"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(3)}
        />
      </g>

      {/* Thin cloud bands, high and far. */}
      <g opacity="0.3">
        <g className="art-drift" style={loop({ dur: 26 })}>
          <path d="M28 62h74M52 74h112" pathLength={1} className="art-draw" style={step(5)} />
        </g>
        <g className="art-drift" style={loop({ dur: 34, delay: -9 })}>
          <path d="M236 46h96M300 58h62" pathLength={1} className="art-draw" style={step(6)} />
        </g>
      </g>

      <line
        x1="0"
        y1="150"
        x2="400"
        y2="150"
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <Glints cx={262} top={162} rows={6} order={5} />
      <Ripples cx={98} cy={232} rings={3} />
    </Plate>
  );
}
