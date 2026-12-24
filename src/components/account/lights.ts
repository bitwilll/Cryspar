import type { SeaPoint } from "@/components/art/sea/LiveSea";

/**
 * Where a person's lights lie on the water, in the order they are lit: one for
 * each thing they have put in place. Spread by hand, so that any number of
 * them looks like a place someone chose, and never in a row.
 *
 * The first ten are the ten steps of onboarding. There the plan stands at the
 * right, before the water, so they keep to either side of it, and clear of the
 * sun's path near 0.555.
 */
const PLACES: ReadonlyArray<SeaPoint> = [
  { x: 0.44, depth: 0.4 },
  { x: 0.28, depth: 0.26 },
  { x: 0.47, depth: 0.7 },
  { x: 0.14, depth: 0.46 },
  { x: 0.35, depth: 0.62 },
  { x: 0.95, depth: 0.36 },
  { x: 0.21, depth: 0.74 },
  { x: 0.39, depth: 0.2 },
  { x: 0.07, depth: 0.27 },
  { x: 0.06, depth: 0.64 },
  { x: 0.66, depth: 0.32 },
  { x: 0.73, depth: 0.66 },
  { x: 0.84, depth: 0.22 },
  { x: 0.81, depth: 0.5 },
  { x: 0.92, depth: 0.7 },
];

/** The lights for `count` things in place. */
export function lights(count: number): SeaPoint[] {
  return PLACES.slice(0, Math.max(0, count));
}
