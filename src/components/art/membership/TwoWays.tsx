import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";

const DOLLARS = { cx: 34, cy: 36 };
const BITCOIN = { cx: 34, cy: 180 };
const R = 32;
const MEET = { cx: 340, cy: 108, r: 22 };
/** The two lines arrive side by side, this far above and below the centre. */
const LANE = 7;

/** One way to pay: a level start that bends to its own place on the meeting ring. */
function way(from: { cx: number; cy: number }, side: -1 | 1) {
  const y = MEET.cy + side * LANE;
  const x = MEET.cx - Math.sqrt(MEET.r * MEET.r - LANE * LANE);
  return `M${from.cx + R} ${from.cy}C190 ${from.cy} 196 ${y} ${x.toFixed(2)} ${y}`;
}

const WAYS = [way(DOLLARS, -1), way(BITCOIN, 1)];

/**
 * How payment works: US dollars and Bitcoin as two equal discs, with two
 * equal lines that arrive side by side at one agreed point. It shows no
 * account, address or code of any kind: payment details are never published
 * on the website.
 *
 * Motion: the discs and their lines draw together, then the meeting point.
 * Dashes keep travelling along both lines at the same pace.
 */
export function TwoWays({ className }: { className?: string }) {
  return (
    <Plate
      viewBox="0 0 364 216"
      className={className}
      label="Two ways to pay, drawn as equals: US dollars by bank wire, or Bitcoin."
    >
      {/* The two ways, drawn faintly, with dashes travelling along them. */}
      {WAYS.map((d) => (
        <g key={d}>
          <path d={d} opacity="0.3" pathLength={1} className="art-draw" style={step(2)} />
          <g className="art-fade" style={{ ...step(10), "--art-dur": "0.9s" } as CSSProperties}>
            <path d={d} strokeDasharray="3 9" className="art-flow" style={loop({ dur: 4 })} />
          </g>
        </g>
      ))}

      {/* The two discs, the same size. */}
      {[DOLLARS, BITCOIN].map(({ cx, cy }) => (
        <g key={cy}>
          <circle
            cx={cx}
            cy={cy}
            r={R}
            stroke="none"
            className="art-fade fill-white/70"
            style={step(0)}
          />
          <circle cx={cx} cy={cy} r={R} pathLength={1} className="art-draw" style={step(0)} />
        </g>
      ))}

      {/* US dollars. */}
      <g transform={`translate(${DOLLARS.cx} ${DOLLARS.cy})`}>
        <path
          d="M9-8C9-12 5.2-14.5 0-14.5S-9-12-9-7.75C-9-3.2-4.6-1.7 0 0S9 3.2 9 7.75C9 12 5.2 14.5 0 14.5S-9 12-9 8M0-19.5v39"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
      </g>

      {/* Bitcoin. */}
      <g transform={`translate(${BITCOIN.cx} ${BITCOIN.cy})`}>
        <path
          d="M-10.5-13.5h13a6.75 6.75 0 0 1 0 13.5h-9.5M-7 0H3.5a6.75 6.75 0 0 1 0 13.5h-14M-7-13.5v27M-2.5-19.5v6M3.5-19.5v6M-2.5 13.5v6M3.5 13.5v6"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
      </g>

      {/* Where they meet: one agreed and confirmed settlement. */}
      <circle
        cx={MEET.cx}
        cy={MEET.cy}
        r={MEET.r}
        stroke="none"
        className="art-fade fill-white/70"
        style={step(5)}
      />
      <circle
        cx={MEET.cx}
        cy={MEET.cy}
        r={MEET.r}
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />
      <path
        d={`M${MEET.cx - 9} ${MEET.cy + 0.5}l6.5 6.5 11.5-13.5`}
        pathLength={1}
        className="art-draw"
        style={step(7)}
      />
    </Plate>
  );
}
