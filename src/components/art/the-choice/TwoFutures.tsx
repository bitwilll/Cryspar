import { Horizon, Onward, Plate, step } from "../primitives";

/*
 * Both plates share one canvas, 320 wide, with the far horizon at y = 80.
 * Only the band from y = 44 to 194 is shown: a little open sky over the far
 * horizon, and the near shore.
 */
const HORIZON = 80;
const VIEW = "0 44 320 150";

/* The plan: a sheet with a folded corner, standing on the near shore. */
const SHEET = "M30 103h32l12 12v38H30z";

/* The sapling's three leaves as one path, drawn about its foot at (0, 0). */
const LEAVES =
  "M0-14c-6-10-14-13-20-12c2 8 10 13 20 12zM0-22c5-9 12-12 18-11c-1 7-9 12-18 11zM0-32c-5-5-5-12 0-18c5 6 5 13 0 18z";
const SAPLING = { x: 150, y: 152 };

export type Future = "never" | "open";

/**
 * Two futures, both provided for: a pair of plates set over the two columns
 * of the same name, drawn from one canvas so their shared parts line up.
 *
 * In both, a sealed plan stands on the near shore, and a solid line runs
 * from it down along the shore to a sapling: the people you love, provided
 * for. That part is identical, because it holds in either future.
 *
 * - "never", if revival never becomes possible: the plan and the sapling on
 *   the shore, under open sky. Nothing in it is missing or gives out: the
 *   plan has done its work, so the scene is at rest once drawn.
 * - "open", if revival one day becomes possible: the same, and one more
 *   line, still being drawn, leaving the plan and reaching out across the
 *   water toward the far horizon. It stops short of it: the possibility kept
 *   open, never anything achieved.
 *
 * Neither plate carries a dawn. The two futures are outcomes, and dawn never
 * pictures an outcome: as with legacy's OutcomeMarks, neither future is
 * warmer than the other. The columns under the plates say what they show, so
 * they carry no label.
 *
 * Motion: the horizon and the shore draw; the plan arrives and is sealed;
 * the line leaves it and reaches the sapling, which grows. In "open" the
 * line still being drawn sets out last, and its dashes keep travelling
 * toward the far horizon. "never" stays still once it has arrived, as the
 * pair's quiet half. The sapling and the plan are steady in both.
 */
export function FuturePlate({
  future,
  className,
  play,
}: {
  future: Future;
  className?: string;
  play?: boolean;
}) {
  const open = future === "open";

  return (
    <Plate viewBox={VIEW} className={className} play={play}>
      <Horizon y={HORIZON} to={320} order={0} />

      {/* The near shore. */}
      <path
        d="M0 158c48-5 112-7 166-3c30 2 52 7 66 15"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(0.5)}
      />

      {/* The plan, sealed: a sheet, its folded corner, lines of writing and a seal. */}
      <path d={SHEET} stroke="none" className="art-fade fill-white/70" style={step(1)} />
      <path d={SHEET} pathLength={1} className="art-draw" style={step(1)} />
      <path
        d="M62 103v12h12M38 122h26M38 131h26M38 140h14"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(2)}
      />
      <circle cx="62" cy="142" r="4.5" pathLength={1} className="art-draw" style={step(3)} />
      <circle cx="62" cy="142" r="1.6" stroke="none" className="art-fade fill-tide" style={step(3)} />

      {/* The line leaves the plan. */}
      <path d="M74 128h10" pathLength={1} className="art-draw" style={step(3)} />
      <circle cx="84" cy="128" r="2.6" stroke="none" className="art-fade fill-tide" style={step(4)} />

      {/* Provided for: a solid line down along the shore, to the sapling's foot. */}
      <path
        d={`M84 128c16 0 22 24 ${SAPLING.x - 84} 24`}
        pathLength={1}
        className="art-draw"
        style={step(4, 0.7)}
      />

      {/* The sapling. */}
      <path
        d={`M${SAPLING.x} ${SAPLING.y}V${SAPLING.y - 32}`}
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />
      <g transform={`translate(${SAPLING.x} ${SAPLING.y})`}>
        <path d={LEAVES} stroke="none" className="art-fade fill-haze" style={step(5.5)} />
        <path d={LEAVES} pathLength={1} className="art-draw" style={step(5.5)} />
      </g>

      {/*
       * Kept open: a line still being drawn, rising clear of the sapling's
       * top leaf and out across the water. It ends at (234, 88), on the
       * water: short of the far horizon, and clear of it, so its dashes
       * never run along it.
       */}
      {open ? <Onward d="M84 128c16-30 70-40 150-40" order={6} /> : null}
    </Plate>
  );
}
