import { useId } from "react";
import { Glints, Horizon, Marker, Onward, Plate, Sun, step } from "../primitives";

/* The canvas is 480 wide. The near line is y = 170; the far horizon is y = 88. */
const NEAR = 170;
const FAR = 88;

/* The sapling, as on /hope: three leaves on a stem whose foot is (170, 172). Moved here to stand on the near line at x = 40. */
const SAPLING = "translate(-130 -2)";
const LEAVES =
  "M170 158c-6-10-14-13-20-12c2 8 10 13 20 12zM170 150c5-9 12-12 18-11c-1 7-9 12-18 11zM170 140c-5-5-5-12 0-18c5 6 5 13 0 18z";

/* The storage vessel, as on the home page: its foot is centred on (168, 149). Moved here to stand on the near line at x = 280. */
const VESSEL_AT = "translate(112 21)";
const VESSEL =
  "M163.5 104v7c0 5.5-10.5 5-10.5 13v20a5 5 0 0 0 5 5h20a5 5 0 0 0 5-5v-20c0-8-10.5-7.5-10.5-13v-7";
/* What the vessel keeps: the part of its body below the level line. */
const KEPT = "M153 129v15a5 5 0 0 0 5 5h20a5 5 0 0 0 5-5v-15z";

/**
 * “Membership begins in life, not after it”: one line through a membership.
 *
 * - In life, on the left: the line is solid. A young tree stands at its
 *   start (the people you love, provided for, as on /hope), and marker posts
 *   follow, set a little further out each time: the plan, the agreement, the
 *   reviews, each in place.
 * - Kept for later, on the right: a storage vessel stands where the solid
 *   line ends, and the line carries on from it in travelling dashes, out
 *   across the water toward a low sun on the far horizon. It stops on the
 *   water, short of the light: the possibility kept open, never anything
 *   reached. Nothing here pictures revival, return or anyone waking.
 *
 * Shown centred between the heading and the two columns, its middle falls
 * between them, so each half sits over the column it pictures. The columns
 * say the same in words, so it carries no label.
 *
 * Motion: the near line draws, then the far horizon; the tree grows, the
 * posts rise one by one and the vessel settles; the dashes set out and the
 * sun rises last, with its light on the water. Afterwards the dashes keep
 * travelling toward the light (one idea) and the light breathes and
 * shimmers (the other). The tree, the posts and the vessel stay still.
 */
export function NowAndLater({ className }: { className?: string }) {
  const sky = useId();
  return (
    <Plate viewBox="0 44 480 140" className={className}>
      <defs>
        {/* The sky, so the sun shows only above the water while it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="480" height={FAR} />
        </clipPath>
      </defs>

      {/* The far light, clearing the horizon a little. Drawn first so the horizon stays whole over its halo. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={424} cy={FAR - 4} r={18} rise={10} edge order={5} />
      </g>
      <Horizon y={FAR} from={200} to={480} fade="start" order={0.5} />
      <Glints cx={424} top={99} rows={4} spread={0.6} order={5.5} />

      {/* In life: the solid line, from the tree to the vessel's far side. */}
      <path d={`M16 ${NEAR}H300`} pathLength={1} className="art-draw" style={step(0)} />

      {/* The young tree. */}
      <g transform={SAPLING}>
        <path d="M170 172V140" pathLength={1} className="art-draw" style={step(1)} />
        <path d={LEAVES} stroke="none" className="art-fade fill-haze" style={step(1.5)} />
        <path d={LEAVES} pathLength={1} className="art-draw" style={step(1.5)} />
      </g>

      {/* Steps in place, each a little further out than the last. */}
      <Marker x={100} y={NEAR} h={26} order={2} />
      <Marker x={160} y={NEAR} h={26} order={2.5} />
      <Marker x={232} y={NEAR} h={26} order={3} />

      {/* Kept for later: the vessel, closed, and the level kept inside it. */}
      <g transform={VESSEL_AT}>
        <path d={`${VESSEL}z`} stroke="none" className="art-fade fill-white/70" style={step(3.5)} />
        <path d={KEPT} stroke="none" className="art-fade fill-sky/60" style={step(4)} />
        <path d={VESSEL} pathLength={1} className="art-draw" style={step(3.5)} />
        <path
          d="M161 104h14M153 129h30"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(4)}
        />
      </g>

      {/*
       * The line carried on: it leaves the solid line level, rises across the
       * water and stops at (380, 100), 13 units short of the sun's halo.
       */}
      <Onward d={`M300 ${NEAR}C336 ${NEAR} 350 116 380 100`} order={4.5} opacity={0.85} />
    </Plate>
  );
}
