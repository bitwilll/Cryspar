import { useId } from "react";
import { Birds, Glints, Horizon, Plate, Sun } from "../primitives";

/* The canvas is 400 x 300, as for StillWater, with the horizon at y = 170. */
const HORIZON = 170;
const SUN_X = 272;

/* Far-off birds flying into the light, nearest first: [x, y, size, wingbeat delay]. */
const FLOCK = [
  [186, 84, 1, 0],
  [210, 70, 0.85, -0.9],
  [164, 68, 0.7, -1.7],
  [232, 92, 0.6, -0.4],
  [146, 90, 0.55, -1.2],
] as const;

/**
 * The closing morning, the warmest scene on the site: the sun risen clear of
 * the horizon, the widest light on the water, and far-off birds flying into
 * it. Nothing else is drawn. It belongs in the closing scene, so that a visit
 * ends in the same morning on every page.
 *
 * The sun is the drawing's one dawn shape, and the only sun on the site whose
 * disc has fully cleared the horizon; its halo is the largest. It means light
 * arriving, never an outcome: nothing here pictures revival, return or anyone
 * waking. It is the warmer successor to StillWater on the same canvas, so the
 * closing scene can take either. The words beside it carry the meaning, so it
 * carries no label.
 *
 * Motion: the horizon draws; the sun rises out of the sea into place and its
 * edge draws; its light reaches across the water, row by row; the birds come
 * last. Afterwards the halo breathes and the light shimmers (one idea), and
 * the birds glide and beat their wings (the other).
 */
export function Morning({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the water while it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      {/* At rest the disc stands 14 units clear of the horizon; it rises 18 out of the sea. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN_X} cy={116} r={40} halo={2.2} rise={18} edge order={1} />
      </g>

      {/* The horizon fades toward the words on the left. */}
      <Horizon y={HORIZON} to={400} fade="start" order={0} />

      {/* The widest light on the water on the site, reaching toward the reader. */}
      <Glints cx={SUN_X} top={180} rows={6} spread={1.25} order={3} />

      <Birds flock={FLOCK} order={8} dur={26} />
    </Plate>
  );
}
