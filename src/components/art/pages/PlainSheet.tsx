import { useId } from "react";
import { Plate, Sun, loop, step } from "../primitives";

/** The horizon the sheet stands on. */
const HORIZON = 236;

/** A low sun on the horizon, to the right of the sheet. */
const SUN = { cx: 316, r: 12 };

/**
 * Light on the water, row by row: the sheet's reflection, broken level strokes
 * as wide as the sheet, and beside it the first light of the low sun.
 */
const reflection = [
  { d: "M146 246h40M196 246h58M311 246h10", opacity: 0.5 },
  { d: "M152 256h26M188 256h44M240 256h10M307 256h18", opacity: 0.38 },
  { d: "M162 268h34M208 268h30M303 268h26", opacity: 0.25 },
];

/**
 * The fine print as one plain sheet standing on the horizon: a few short
 * headings, each with its lines under it, and its reflection in the water
 * below. A low sun sits on the horizon beside it, so even the fine print
 * belongs to the same morning as the rest of the site. Decorative, so it
 * carries no label.
 *
 * Motion: the horizon and the sheet draw, the headings and their lines are
 * written in order, the light reaches the water and the low sun arrives last.
 * The sun breathes and the light on the water shimmers.
 */
export function PlainSheet({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 40 400 250" className={className} play={play}>
      <defs>
        {/* Everything above the horizon, so the sun shows only its upper half. */}
        <clipPath id={sky}>
          <rect x="0" y="40" width="400" height={HORIZON - 40} />
        </clipPath>
      </defs>

      <path
        d="M140 236V62h102l18 18v156z"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(1)}
      />
      <path d="M36 236h328" opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />
      <path
        d="M140 236V62h102l18 18v156"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />
      <path d="M242 62v18h18" opacity="0.55" pathLength={1} className="art-draw" style={step(2)} />

      {/* Three statements: a heading, then its lines. */}
      <path d="M156 98h38" pathLength={1} className="art-draw" style={step(3)} />
      <path
        d="M156 111h88M156 123h70"
        opacity="0.4"
        pathLength={1}
        className="art-draw"
        style={step(3.5)}
      />
      <path d="M156 147h28" pathLength={1} className="art-draw" style={step(4.5)} />
      <path
        d="M156 160h88M156 172h80"
        opacity="0.4"
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />
      <path d="M156 196h46" pathLength={1} className="art-draw" style={step(6)} />
      <path d="M156 209h62" opacity="0.4" pathLength={1} className="art-draw" style={step(6.5)} />

      {reflection.map((row, index) => (
        <g key={row.d} opacity={row.opacity}>
          <g className="art-breathe" style={loop({ dur: 6 + index * 1.5, delay: -index * 2 })}>
            <path d={row.d} pathLength={1} className="art-draw" style={step(6 + index * 0.6)} />
          </g>
        </g>
      ))}

      {/* The low sun: its disc and halo, cut off at the horizon, and its edge drawn in. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN.cx} cy={HORIZON} r={SUN.r} order={7.5} />
      </g>
      <path
        d={`M${SUN.cx - SUN.r} ${HORIZON}a${SUN.r} ${SUN.r} 0 0 1 ${SUN.r * 2} 0`}
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(7.5)}
      />
    </Plate>
  );
}
