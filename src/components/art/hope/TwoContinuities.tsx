import { useId } from "react";
import { Glints, Horizon, Onward, Plate, Sun, step } from "../primitives";

/* The canvas is 400 x 240, with the far horizon at y = 90 and the near shore below. */
const HORIZON = 90;

/* The plan: a sheet with a folded corner, standing on the near shore. */
const SHEET = "M34 112h40l14 14v46H34z";

/* The sapling's three leaves as one path: one to the left, one to the right, a bud at the top. */
const LEAVES =
  "M170 158c-6-10-14-13-20-12c2 8 10 13 20 12zM170 150c5-9 12-12 18-11c-1 7-9 12-18 11zM170 140c-5-5-5-12 0-18c5 6 5 13 0 18z";

/**
 * Two kinds of continuity: one plan, two directions, near and far. On the
 * near shore stands a sealed plan. From it a solid line runs down along the
 * shore to a sapling: what you put in place now, the people you love provided
 * for. A second line, still being drawn, reaches out across the water toward
 * a low sun on the far horizon: what you keep open. It stops short of the
 * light, on the water: toward the light, not arrived.
 *
 * The sun is the drawing's one dawn shape. It means light arriving, never an
 * outcome: nothing here pictures revival, return or anyone waking. The two
 * columns beside the drawing say the same, so it carries no label.
 *
 * Motion: the horizon and the shore draw; the plan arrives and is sealed; the
 * line leaves it and forks; the solid branch reaches the sapling, which grows;
 * the dashed branch sets out; the sun rises last, with its light. Afterwards
 * the light breathes and shimmers (one idea) and the dashes keep travelling
 * toward it (the other). The sapling is steady: it never moves.
 */
export function TwoContinuities({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 0 400 240" className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the water while it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      {/* The far light: a low sun, half risen on the horizon. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={336} cy={HORIZON} r={18} rise={10} edge order={7} />
      </g>

      {/* The far horizon fades toward the words on the left. */}
      <Horizon y={HORIZON} to={400} fade="start" order={0} />
      <Glints cx={336} top={100} rows={3} spread={0.6} order={7.5} />

      {/* The near shore. */}
      <path
        d="M0 176c56-6 132-8 196-4c34 2 60 8 78 18"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(0.5)}
      />

      {/* The plan, sealed: a sheet, its folded corner and lines of writing, and a seal. */}
      <path d={SHEET} stroke="none" className="art-fade fill-white/70" style={step(1)} />
      <path d={SHEET} pathLength={1} className="art-draw" style={step(1)} />
      <path
        d="M74 112v14h14M44 136h30M44 146h30M44 156h16"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(2)}
      />
      <circle cx="74" cy="160" r="5" pathLength={1} className="art-draw" style={step(3)} />
      <circle cx="74" cy="160" r="2" stroke="none" className="art-fade fill-tide" style={step(3)} />

      {/* The line leaves the plan, and forks. */}
      <path d="M88 132H100" pathLength={1} className="art-draw" style={step(3)} />
      <circle
        cx="100"
        cy="132"
        r="3"
        stroke="none"
        className="art-fade fill-tide"
        style={step(4)}
      />

      {/* What you put in place now: a solid line down along the shore, to the sapling's foot. */}
      <path
        d="M100 132c18 0 24 40 70 40"
        pathLength={1}
        className="art-draw"
        style={step(4, 0.7)}
      />

      {/* The sapling. */}
      <path d="M170 172V140" pathLength={1} className="art-draw" style={step(5)} />
      <path d={LEAVES} stroke="none" className="art-fade fill-haze" style={step(5.5)} />
      <path d={LEAVES} pathLength={1} className="art-draw" style={step(5.5)} />

      {/*
       * What you keep open: a line still being drawn, rising clear of the
       * sapling and out across the water. It ends at (296, 92), 22 units short
       * of the sun's disc.
       */}
      <Onward d="M100 132c30-24 90-38 196-40" order={6} />
    </Plate>
  );
}
