import { useId } from "react";
import { Glints, Plate, Ripples, Sun, loop, step } from "./primitives";

/** Far-off birds: [x, y, size, wingbeat delay]. They sit up and to the left of the sun. */
const BIRDS: Array<[number, number, number, number]> = [
  [176, 92, 1, 0],
  [200, 76, 0.8, -0.9],
  [152, 78, 0.65, -1.7],
  [224, 98, 0.55, -0.4],
];

/**
 * The site's signature scene: a low sun on a level horizon, birds crossing the
 * sky beside it, and the sun's light on the water ending in one set of
 * ripples. Everything on the water sits on the sun's own axis. Decorative, so
 * it carries no label.
 *
 * Motion: the horizon draws first, the sun arrives, its light shimmers, the
 * birds glide and beat their wings, the clouds drift and the ripples widen.
 */
export function StillWater({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  const fade = useId();
  return (
    <Plate className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height="150" />
        </clipPath>
        {/* The horizon fades out toward the text instead of stopping dead. */}
        <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="150" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${sky})`}>
        <Sun cx={270} cy={150} r={42} order={3} />
        <path
          d="M228 150a42 42 0 0 1 84 0"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(3)}
        />
      </g>

      {/* Thin cloud bands, high and far. */}
      <g opacity="0.3">
        <g className="art-drift" style={loop({ dur: 34, delay: -9 })}>
          <path d="M286 44h82M318 56h60" pathLength={1} className="art-draw" style={step(6)} />
        </g>
      </g>

      {/* Birds beside the sun. */}
      <g className="art-glide" style={loop({ dur: 24 })}>
        {BIRDS.map(([x, y, size, delay], index) => (
          <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
            <g className="art-flap" style={loop({ dur: 2.6 + index * 0.3, delay })}>
              <path
                d="M-9 0q4.5-6 9-1q4.5-5 9 1"
                opacity={0.85 - index * 0.12}
                className="art-fade"
                style={step(7 + index)}
              />
            </g>
          </g>
        ))}
      </g>

      {/* y2 differs by a hair so the gradient has a box to paint in. */}
      <line
        x1="0"
        y1="150"
        x2="400"
        y2="150.01"
        stroke={`url(#${fade})`}
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <Glints cx={270} top={162} rows={4} order={5} />
      <Ripples cx={270} cy={238} rings={3} size={0.82} />
    </Plate>
  );
}
