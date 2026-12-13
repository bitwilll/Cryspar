import { useId } from "react";
import { Glints, Horizon, Onward, Plate, Stars, Sun, step } from "../primitives";

/* The canvas is 400 x 300, as for StillWater, with the horizon at y = 168. */
const HORIZON = 168;
const SUN_X = 298;

/* The vessel stands on the near shore, at the left. */
const SHORE = 262;
const OUTER =
  "M66 172V180C66 188 50 188 50 198V252A10 10 0 0 0 60 262H96A10 10 0 0 0 106 252V198C106 188 90 188 90 180V172";
const INNER =
  "M72 172V182C72 192 57 192 57 202V250A6 6 0 0 0 63 256H93A6 6 0 0 0 99 250V202C99 192 84 192 84 182V172";
const LEVEL = 206;
const LIQUID = `M57 ${LEVEL}H99V250A6 6 0 0 1 93 256H63A6 6 0 0 1 57 250Z`;

/* Stars high over the vessel, away from the sun: [x, y, size]. */
const STARS = [
  [64, 44, 1],
  [124, 28, 0.8],
  [176, 62, 0.9],
  [226, 30, 0.7],
  [100, 92, 0.6],
  [150, 118, 0.5],
] as const;

/**
 * The long term on /how-it-works: stars giving way to morning over a storage
 * vessel on the near shore. The vessel stands still and full: care holds
 * steady. From its foot a line goes out across the water toward the first
 * light, still being drawn: the time care continues for, and the possibility
 * kept open while it does. The stars settle and stay; nothing drains, and
 * nothing comes back along the line.
 *
 * The sun has lifted a little clear of the horizon, one step warmer than the
 * page's opening. It is light arriving, never an outcome, and the dashes stop
 * short of it. The words beside it carry the meaning, so it carries no label.
 *
 * Motion: the horizon and the shore draw, the vessel draws and fills, the
 * stars give way as the sun rises, and the line sets out. Afterwards the
 * dashes keep travelling toward the light (one idea), and the halo breathes
 * and the light shimmers on the water (the other). The vessel stays still.
 */
export function CareContinues({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 10 400 270" className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      <Stars stars={STARS} order={1.5} />

      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN_X} cy={HORIZON - 8} r={25} halo={1.9} rise={10} edge order={2} />
      </g>
      <Horizon y={HORIZON} from={120} to={400} fade="start" order={0} />
      <Glints cx={SUN_X} top={HORIZON + 11} rows={4} spread={0.9} order={3.5} />

      {/* The near shore the vessel stands on. */}
      <path
        d={`M24 ${SHORE}H196`}
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(0.3)}
      />

      {/* The vessel: two walls with the vacuum between them, a lid, and the liquid kept full. */}
      <path d={LIQUID} stroke="none" className="art-fade fill-sky/60" style={step(1.8)} />
      <path d={OUTER} pathLength={1} className="art-draw" style={step(0.6)} />
      <path d={INNER} opacity="0.3" pathLength={1} className="art-draw" style={step(1.1)} />
      <path d="M62 172h32" pathLength={1} className="art-draw" style={step(1.4)} />
      <path
        d={`M57 ${LEVEL}H99`}
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(1.8)}
      />

      {/* Care continues: the line goes out toward the light, still being drawn. */}
      <Onward d="M114 258C152 254 198 226 236 176" order={2.6} opacity={0.85} />
    </Plate>
  );
}
