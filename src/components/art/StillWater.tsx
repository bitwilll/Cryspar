import { useId } from "react";
import { Birds, Glints, Horizon, Plate, Ripples, Sun, loop, step } from "./primitives";

/** Far-off birds flying toward the light: [x, y, size, wingbeat delay]. They sit up and to the left of the sun. */
const BIRDS = [
  [176, 92, 1, 0],
  [200, 76, 0.8, -0.9],
  [152, 78, 0.65, -1.7],
  [224, 98, 0.55, -0.4],
] as const;

/**
 * The site's signature scene, and the closing's first morning: a low sun on a
 * level horizon with a wide, warm halo, birds crossing the sky toward it, and
 * its light on the water ending in one set of ripples. Everything on the water
 * sits on the sun's own axis. `Morning` (art/hope) is its warmer successor,
 * with the sun clear of the horizon; this scene stays for any page that keeps
 * it. Decorative, so it carries no label.
 *
 * Motion: the horizon draws first, the sun arrives, its light shimmers, the
 * birds glide and beat their wings, the clouds drift and the ripples widen.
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
        <Sun cx={270} cy={150} r={42} halo={2} edge order={3} />
      </g>

      {/* Thin cloud bands, high and far. */}
      <g opacity="0.3">
        <g className="art-drift" style={loop({ dur: 34, delay: -9 })}>
          <path d="M286 44h82M318 56h60" pathLength={1} className="art-draw" style={step(6)} />
        </g>
      </g>

      <Birds flock={BIRDS} order={7} />

      {/* The horizon fades out toward the text instead of stopping dead. */}
      <Horizon y={150} to={400} fade="start" order={0} />
      <Glints cx={270} top={162} rows={4} order={5} />
      <Ripples cx={270} cy={238} rings={3} size={0.82} />
    </Plate>
  );
}
