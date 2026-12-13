import { Onward, Plate, step } from "../primitives";

/** The three places the encrypted pieces are held: [left edge, vertical middle]. */
const HOLDS = [
  [224, 92],
  [276, 154],
  [330, 118],
] as const;

/* Where the plan divides: three short branches fanning out, top to bottom. */
const FAN = "M104 138c12 0 14-18 26-18M104 138h26M104 138c12 0 14 16 26 16";

/*
 * From the end of each branch to the left edge of its place, in the order of
 * HOLDS: the top branch to the near box, the lower one to the box below, the
 * middle one out to the far box. None of them cross.
 */
const ROUTES = [
  "M130 120c40 0 50-28 94-28",
  "M130 154c50 0 90 0 146 0",
  "M130 138c70 0 120-20 200-20",
] as const;

/**
 * BitWill's design, as legacy.ts states it, in one diagram: you sign the
 * transactions in advance on your own device, and they are encrypted, split
 * and distributed across independent infrastructure. Your key stays where it
 * is: no line leads away from it.
 *
 * - On the left, on your own ground: the signed plan, and your key at rest
 *   beside it.
 * - One line leaves the plan and divides in three, out to three closed boxes,
 *   each on its own level line: separate places, none holding the whole.
 *
 * It is a diagram of a design, so it stays cool and has no dawn. It repeats
 * the points beside it, so it carries no label.
 *
 * Motion: the ground, the plan and the key draw first, then the line divides
 * and the boxes settle into place. Afterwards the dashes keep travelling out
 * along the three lines. The key never moves.
 */
export function PartnerPlate({ className }: { className?: string }) {
  return (
    <Plate viewBox="16 70 352 116" className={className}>
      {/* Your own ground. */}
      <path
        d="M24 176c36-2 84-3 130-1"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />

      {/* The plan, signed on your own device. */}
      <path d="M46 112h26l10 10v52H46z" stroke="none" className="art-fade fill-white/70" style={step(1)} />
      <path d="M46 112h26l10 10v52H46z" pathLength={1} className="art-draw" style={step(0.5)} />
      <path
        d="M72 112v10h10M53 130h22M53 138h22M53 146h14"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(1.2)}
      />
      <path
        d="M53 160c2-4 3.5-5.5 4.5-4.5s-.5 4 1 4 2-3.5 3.5-3 .5 3 2 3 3-1 5-1"
        pathLength={1}
        className="art-draw"
        style={step(1.8)}
      />

      {/* Your key, at rest beside it. */}
      <circle cx="100" cy="168" r="6" stroke="none" className="art-fade fill-white/70" style={step(2)} />
      <circle cx="100" cy="168" r="6" pathLength={1} className="art-draw" style={step(1.6)} />
      <circle
        cx="100"
        cy="168"
        r="1.8"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(2.2)}
      />
      <path d="M106 168h24M124.5 168v4.5M129 168v5.5" pathLength={1} className="art-draw" style={step(2.2)} />

      {/* One line leaves the plan and divides. */}
      <path d="M82 138h20" pathLength={1} className="art-draw" style={step(2.8)} />
      <circle cx="104" cy="138" r="2.6" stroke="none" className="art-fade fill-tide" style={step(3.2)} />
      <path d={FAN} pathLength={1} className="art-draw" style={step(3.2)} />
      {ROUTES.map((d, index) => (
        <Onward key={d} d={d} order={3.4 + index * 0.4} dur={8} opacity={0.7} />
      ))}

      {/* Three separate places, each on its own level line. */}
      {HOLDS.map(([x, y], index) => (
        <g key={x}>
          <path
            d={`M${x - 8} ${y + 9}h38`}
            opacity="0.55"
            pathLength={1}
            className="art-draw"
            style={step(4 + index * 0.5)}
          />
          <g className="art-rise" style={step(4.4 + index * 0.5)}>
            <rect x={x} y={y - 9} width="22" height="18" rx="1.5" stroke="none" className="fill-white/70" />
            <rect x={x} y={y - 9} width="22" height="18" rx="1.5" />
            <path d={`M${x} ${y - 3}h22M${x + 11} ${y - 3}v4.5`} />
          </g>
        </g>
      ))}
    </Plate>
  );
}
