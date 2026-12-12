import { useId } from "react";
import { Glints, Horizon, Plate, Stars, Sun } from "../primitives";

/* The canvas is 640 x 400, with the horizon at y = 268 and the sun right of center. */
const HORIZON = 268;
const SUN_X = 408;

/* Stars still out, high on the left and clear of the sun's halo: [x, y, size]. */
const STARS = [
  [52, 48, 1],
  [104, 96, 0.8],
  [160, 34, 0.9],
  [212, 70, 0.7],
  [266, 26, 0.8],
  [78, 150, 0.6],
  [146, 128, 0.7],
] as const;

/**
 * First light: the picture of what the work is for, as a whole. The stars are
 * still out on the left; on the right the first light breaks from the
 * horizon, and its path reaches across the water toward the reader. Nothing
 * else: no birds, posts, clouds or ripples. The night side and the light are
 * the whole picture.
 *
 * The sun is the drawing's one dawn shape. It means light arriving, never an
 * outcome: nothing here pictures revival, return or anyone waking. The words
 * beside the drawing say what it stands for, so it carries no label.
 *
 * Used at hero scale in the /hope intro (with `play`), and beside "Where the
 * work is heading" on the home page (inside `<Reveal>`).
 *
 * Motion: the horizon draws; the sun rises out of the sea while the stars give
 * way to morning (they settle, faint, and never vanish); the sun's edge draws;
 * then the light reaches across the water, row by row. Afterwards only the
 * light moves: the halo breathes and the glints shimmer.
 */
export function FirstLight({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 0 640 400" className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the water as it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="640" height={HORIZON} />
        </clipPath>
      </defs>

      <Stars stars={STARS} order={1} />

      {/*
       * The sun breaking from the horizon: at rest 62 of its 88 units show
       * above the water. It rises 22 units out of the sea as it arrives.
       */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN_X} cy={250} r={44} halo={1.8} rise={22} edge order={1} />
      </g>

      {/* The horizon fades toward the words on the left. */}
      <Horizon y={HORIZON} to={640} fade="start" order={0} />

      {/* The path of light across the water, widening toward the reader. */}
      <Glints cx={SUN_X} top={278} rows={6} spread={1.1} order={4} />
    </Plate>
  );
}
