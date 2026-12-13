import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

/** A ring 96 round, so that "3 9" dashes travel it without a seam. */
const CIRCULATION_R = 15.279;

/** The finest branches of the vessel tree, each followed from the stem to its tip. */
const VESSELS = [
  "M4 24H15C21 24 22 15.5 28 15.5C33 15.5 34 10 41 10",
  "M4 24H15C21 24 22 15.5 28 15.5C33 15.5 34 20.5 41 20.5",
  "M4 24H15C21 24 22 32.5 28 32.5C33 32.5 34 27.5 41 27.5",
  "M4 24H15C21 24 22 32.5 28 32.5C33 32.5 34 38 41 38",
];

/** The scattered dots of a glass: no order, no lattice. */
const GLASS = [
  [24.8, 15.6],
  [18.1, 17.4],
  [30.9, 19.2],
  [22.1, 22.6],
  [15.6, 23.4],
  [28.6, 25.1],
  [33.1, 27.2],
  [18.6, 29.6],
  [25.1, 31.1],
  [30.1, 33.2],
  [21.2, 35.3],
] as const;

/**
 * One sign for each of the four stages at the time, matched to the stage ids
 * in src/content/science.ts. These are procedure diagrams, so they stay cool
 * and exact, with no dawn. They accompany each stage's own words, so they
 * carry no label. An id with no sign draws nothing.
 *
 * - stabilize: circulation restored, around cold water: a ring travelled by
 *   dashes, three level lines inside it.
 * - perfuse: the body's own vessels, a stem dividing and dividing again, with
 *   the solution travelling out along every branch.
 * - vitrify: a round of glass, its dots scattered and still.
 * - store: the dewar, two walls with the vacuum between them, the liquid
 *   nitrogen kept up to its level.
 *
 * Motion: each draws itself in a few steps; `order` offsets the start so a
 * row of them plays in sequence. Afterwards one thing in three of them keeps
 * moving: the circulation, the flow through the vessels, the level that is
 * kept topped up. The glass stays still.
 */
export function StageMark({
  stage,
  order = 0,
  className,
}: {
  /** A stage id from science.ts. */
  stage: string;
  order?: number;
  className?: string;
}) {
  const at = (index: number) => step(order + index);

  if (stage === "stabilize") {
    return (
      <Mark className={className}>
        <circle
          cx="24"
          cy="24"
          r={CIRCULATION_R}
          opacity="0.3"
          transform="rotate(-90 24 24)"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path d="M18 19.5h12" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
        <path d="M15.5 24h17" pathLength={1} className="art-draw" style={at(1.3)} />
        <path d="M18 28.5h12" opacity="0.55" pathLength={1} className="art-draw" style={at(1.6)} />
        <g className="art-fade" style={at(2.2)}>
          <circle
            cx="24"
            cy="24"
            r={CIRCULATION_R}
            strokeDasharray="3 9"
            className="art-flow"
            style={loop({ dur: 6 })}
          />
        </g>
      </Mark>
    );
  }

  if (stage === "perfuse") {
    return (
      <Mark className={className}>
        <g opacity="0.45">
          {VESSELS.map((d, index) => (
            <path key={d} d={d} pathLength={1} className="art-draw" style={at(index * 0.25)} />
          ))}
        </g>
        <g className="art-fade" style={at(2)}>
          {VESSELS.map((d, index) => (
            <path
              key={d}
              d={d}
              strokeDasharray="3 9"
              className="art-flow"
              style={loop({ dur: 5, delay: -index * 0.6 })}
            />
          ))}
        </g>
      </Mark>
    );
  }

  if (stage === "vitrify") {
    return (
      <Mark className={className}>
        <circle cx="24" cy="25" r="16" stroke="none" className="art-fade fill-white/70" style={at(0)} />
        <circle
          cx="24"
          cy="25"
          r="16"
          transform="rotate(-90 24 25)"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <g stroke="none" className="fill-tide">
          {GLASS.map(([x, y], index) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y + 1}
              r="1.3"
              className="art-rise"
              style={{ ...at(1 + index * 0.12), "--art-rise": "3px" } as CSSProperties}
            />
          ))}
        </g>
      </Mark>
    );
  }

  if (stage === "store") {
    return (
      <Mark className={className}>
        <path
          d="M15.5 21H32.5V38A2.5 2.5 0 0 1 30 40.5H18A2.5 2.5 0 0 1 15.5 38Z"
          stroke="none"
          className="art-fade fill-sky/60"
          style={at(2)}
        />
        <path
          d="M18 6.5V10C18 12.5 12 12.5 12 16.5V39A4.5 4.5 0 0 0 16.5 43.5H31.5A4.5 4.5 0 0 0 36 39V16.5C36 12.5 30 12.5 30 10V6.5"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path
          d="M21 6.5V10.5C21 14 15.5 14 15.5 18V38A2.5 2.5 0 0 0 18 40.5H30A2.5 2.5 0 0 0 32.5 38V18C32.5 14 27 14 27 10.5V6.5"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={at(0.6)}
        />
        <path d="M16 6.5h16" pathLength={1} className="art-draw" style={at(1.2)} />
        <g className="art-breathe" style={{ ...loop({ dur: 9 }), "--art-low": 0.35 } as CSSProperties}>
          <path
            d="M15.5 21H32.5"
            opacity="0.7"
            pathLength={1}
            className="art-draw"
            style={{ ...at(2), "--art-dur": "1.2s" } as CSSProperties}
          />
        </g>
      </Mark>
    );
  }

  return null;
}
