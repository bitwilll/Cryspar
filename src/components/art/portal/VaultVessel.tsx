import { useId, type CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";

/* The inner vessel holds liquid between these two heights. */
const FULL = 114;
const EMPTY = 250;

const OUTER =
  "M134 38V58C134 80 92 76 92 106V238A22 22 0 0 0 114 260H206A22 22 0 0 0 228 238V106C228 76 186 80 186 58V38";
const INNER =
  "M144 38V60C144 86 102 84 102 110V236A14 14 0 0 0 116 250H204A14 14 0 0 0 218 236V110C218 84 176 86 176 60V38";

const SCALE_X = 246;

/**
 * A place in the arrival for a part that sits inside a looping group. The
 * loop's timing is inherited, so the arrival has to state its own length or
 * it would take as long as one turn of the loop.
 */
function arrive(index: number, dur = 1.4): CSSProperties {
  return { ...step(index), "--art-dur": `${dur}s` } as CSSProperties;
}

/**
 * A storage vessel in cross-section, as a schematic: two walls with the gap
 * between them, a narrow neck under a lid, and liquid nitrogen up to the
 * level given. Nothing is drawn inside it but the liquid. The two callouts
 * repeat figures the page already shows.
 *
 * Motion: the walls draw, the liquid arrives, then the level is marked on the
 * scale. Light keeps moving on the surface and a little vapour drifts from
 * the neck.
 */
export function VaultVessel({
  percent,
  temperature,
  play,
  className,
}: {
  /** Liquid level, 0 to 100. */
  percent: number;
  /** The temperature as the page writes it, with its unit: "−196 °C". */
  temperature: string;
  play?: boolean;
  className?: string;
}) {
  const interior = useId();
  const level = Math.min(100, Math.max(0, percent));
  const surface = Number((EMPTY - ((EMPTY - FULL) * level) / 100).toFixed(1));
  const quarter = (EMPTY - FULL) / 4;

  return (
    <Plate
      viewBox="0 -10 320 290"
      className={className}
      play={play}
      label={`Schematic of a storage vessel in cross-section: liquid nitrogen at ${temperature}, filled to ${level}%.`}
    >
      <defs>
        <clipPath id={interior}>
          <path d={`${INNER}Z`} />
        </clipPath>
      </defs>

      {/* Vapour leaving at the neck. */}
      <g opacity="0.45">
        <g className="art-drift" style={{ ...loop({ dur: 11 }), "--art-shift": "2.5px" } as CSSProperties}>
          <path d="M137 21c-3.5-4 3.5-7 0-11" pathLength={1} className="art-draw" style={arrive(8)} />
        </g>
        <g
          className="art-drift"
          style={{ ...loop({ dur: 14, delay: -5 }), "--art-shift": "2.5px" } as CSSProperties}
        >
          <path
            d="M183 21c3.5-4-3.5-7 0-11c3.5-4-3.5-7 0-11"
            pathLength={1}
            className="art-draw"
            style={arrive(9)}
          />
        </g>
      </g>

      {/* The two walls: the outer shell, and the vessel inside it. */}
      <path d={`${OUTER}Z`} stroke="none" className="art-fade fill-haze" style={step(1)} />
      <path d={`${INNER}Z`} stroke="none" className="art-fade fill-white/70" style={step(2)} />

      {/* The liquid, clipped to the inner vessel. */}
      <g clipPath={`url(#${interior})`}>
        <rect
          x="96"
          y={surface}
          width="128"
          height={EMPTY - surface + 4}
          stroke="none"
          className="art-fade fill-sky/60"
          style={step(4)}
        />
        <rect
          x="96"
          y={surface}
          width="128"
          height={EMPTY - surface + 4}
          stroke="none"
          className="art-fade fill-tide/10"
          style={step(4)}
        />
        <g opacity="0.55">
          <g className="art-breathe" style={loop({ dur: 6 })}>
            <path d={`M126 ${surface + 12}h26`} pathLength={1} className="art-draw" style={arrive(7)} />
          </g>
        </g>
        <g opacity="0.4">
          <g className="art-breathe" style={loop({ dur: 7.5, delay: -3 })}>
            <path d={`M158 ${surface + 25}h36`} pathLength={1} className="art-draw" style={arrive(8)} />
          </g>
        </g>
      </g>

      <path d={OUTER} pathLength={1} className="art-draw" style={step(0)} />
      <path d={INNER} opacity="0.55" pathLength={1} className="art-draw" style={step(1)} />

      {/* The lid and its handle. */}
      <path
        d="M148 27v-5a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v5"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(3)}
      />
      <rect x="126" y="27" width="68" height="11" rx="3.5" stroke="none" className="art-fade fill-white/70" style={step(2)} />
      <rect x="126" y="27" width="68" height="11" rx="3.5" pathLength={1} className="art-draw" style={step(2)} />

      {/* The surface of the liquid. */}
      <line
        x1="102"
        x2="218"
        y1={surface}
        y2={surface}
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />

      {/* The level, read off a scale beside the vessel. */}
      <g opacity="0.3">
        <line
          x1={SCALE_X}
          x2={SCALE_X}
          y1={FULL}
          y2={EMPTY}
          pathLength={1}
          className="art-draw"
          style={step(5)}
        />
        {[0, 1, 2, 3, 4].map((mark) => (
          <line
            key={mark}
            x1={SCALE_X}
            x2={SCALE_X + (mark % 2 === 0 ? 7 : 4)}
            y1={FULL + mark * quarter}
            y2={FULL + mark * quarter}
            pathLength={1}
            className="art-draw"
            style={step(6)}
          />
        ))}
      </g>
      <line
        x1="228"
        x2={SCALE_X}
        y1={surface}
        y2={surface}
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(7)}
      />
      <circle
        cx={SCALE_X}
        cy={surface}
        r="3.5"
        stroke="none"
        className="art-fade fill-tide"
        style={step(8)}
      />
      <text
        x={SCALE_X + 13}
        y={surface + 4}
        stroke="none"
        fontSize="12"
        className="art-fade fill-fathom"
        style={step(9)}
      >
        {level}%
      </text>

      {/* The temperature of the liquid. */}
      <line x1="72" x2="126" y1="204" y2="204" opacity="0.55" pathLength={1} className="art-draw" style={step(8)} />
      <circle cx="128" cy="204" r="2.5" stroke="none" className="art-fade fill-tide" style={step(8)} />
      <text
        x="66"
        y="208"
        textAnchor="end"
        stroke="none"
        fontSize="12"
        className="art-fade fill-fathom"
        style={step(9)}
      >
        {temperature}
      </text>
    </Plate>
  );
}
