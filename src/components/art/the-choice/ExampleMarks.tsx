import type { CSSProperties } from "react";
import type { ChoiceExampleId } from "@/content/types";
import { Marker, Mark, loop, step } from "../primitives";

/** A part that arrives inside a looping group, on its own default timing. */
function arrive(index: number): CSSProperties {
  return { ...step(index), "--art-dur": "initial" } as CSSProperties;
}

/* The Bitcoin sign, as on the payment drawing, at the scale of a mark and centred on (0, 0). */
const BITCOIN =
  "M-6.3-8.1h7.8a4.05 4.05 0 0 1 0 8.1h-5.7M-4.2 0H2.1a4.05 4.05 0 0 1 0 8.1h-8.4M-4.2-8.1v16.2M-1.5-11.7v3.6M2.1-11.7v3.6M-1.5 8.1v3.6M2.1 8.1v3.6";

/* The family tree: the trunk, then two boughs that divide in two. */
const BOUGHS = "M24 42V28M24 31c-4.5 0-9-2.5-11.5-7M24 31c4.5 0 9-2.5 11.5-7M24 28c-1.5-5-3-9-5.5-12.5M24 28c1.5-5 3-9 5.5-12.5";

/* Where the four boughs end: one leaf each, for the four people covered. */
const LEAVES = [
  [12.5, 24],
  [18.5, 15.5],
  [29.5, 15.5],
  [35.5, 24],
] as const;

/**
 * One sign for each example plan, keyed by the example's id in
 * src/content/the-choice.ts. Each draws the situation, not a person: the
 * drawings never show people, and the examples are illustrations, not
 * members. They accompany the example's title, so they carry no label.
 *
 * - Wealth held mostly in Bitcoin: a coin with the Bitcoin sign, and a little
 *   light on its edge.
 * - A life across borders: two places on one level line, and the way
 *   between them, travelled.
 * - A family arranging together: a family tree, four leaves on one trunk,
 *   under one arrangement.
 * - Arranging later in life: a long line of years, each one marked, a post
 *   set where the arrangement is made, and the line carrying on past it.
 *
 * None of them carries a dawn shape: they describe circumstances, and none
 * is warmer than the others.
 *
 * Motion: the four draw one after another, in the order of the list. Then
 * one part of each keeps moving: the light on the coin's edge breathes,
 * dashes travel the way between the two places, the leaves breathe, and the
 * line past the post keeps travelling on.
 */
export function ExampleMark({
  id,
  index = 0,
  className,
}: {
  id: ChoiceExampleId;
  /** The position of the example in its list, so the list draws in order. */
  index?: number;
  className?: string;
}) {
  /* Each mark starts two places after the one before it. */
  const place = (part: number) => index * 2 + part;
  const at = (part: number) => step(place(part));

  if (id === "bitcoin") {
    return (
      <Mark className={className}>
        <circle cx="24" cy="24" r="17" stroke="none" className="art-fade fill-white/70" style={at(0)} />
        <circle cx="24" cy="24" r="17" pathLength={1} className="art-draw" style={at(0)} />
        <g transform="translate(24 24)">
          <path d={BITCOIN} pathLength={1} className="art-draw" style={at(1)} />
        </g>
        {/* Light on the coin's edge. */}
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 8 }), "--art-low": 0.2, "--art-high": 0.6 } as CSSProperties}
        >
          <path d="M30.75 12.31a13.5 13.5 0 0 1 5.49 5.98" pathLength={1} className="art-draw" style={arrive(place(2))} />
        </g>
      </Mark>
    );
  }

  if (id === "borders") {
    const way = "M12.5 34.5C15.5 15 32.5 15 35.5 34.5";
    return (
      <Mark className={className}>
        <path d="M4 38h40" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        <path d={way} opacity="0.3" pathLength={1} className="art-draw" style={at(1)} />
        <g className="art-fade" style={at(1.5)}>
          <path d={way} strokeDasharray="2 4" className="art-flow" style={loop({ dur: 6 })} />
        </g>
        {[10, 38].map((cx, end) => (
          <g key={cx}>
            <circle cx={cx} cy="38" r="3.5" stroke="none" className="art-fade fill-white/70" style={at(0.5 + end * 0.5)} />
            <circle cx={cx} cy="38" r="3.5" pathLength={1} className="art-draw" style={at(0.5 + end * 0.5)} />
          </g>
        ))}
      </Mark>
    );
  }

  if (id === "household") {
    return (
      <Mark className={className}>
        <path d="M8 42h32" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        <path d={BOUGHS} pathLength={1} className="art-draw" style={at(0.5)} />
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 9 }), "--art-low": 0.6, "--art-high": 1 } as CSSProperties}
        >
          {LEAVES.map(([cx, cy], leaf) => (
            <circle
              key={cx}
              cx={cx}
              cy={cy}
              r="3.5"
              className="art-rise fill-haze"
              style={arrive(place(1.5 + leaf * 0.3))}
            />
          ))}
        </g>
      </Mark>
    );
  }

  /*
   * Arranging later in life: a long line of years, each one marked, then a
   * post set where the arrangement is made, one step on, and the line
   * carrying on past it. The points and the post keep one even step of 7.
   * The dashes are 2 on, 4 off over 14 units, so three whole dashes show at
   * rest.
   */
  return (
    <Mark className={className}>
      <path d="M5 34h27" pathLength={1} className="art-draw" style={at(0)} />
      {[9, 16, 23].map((cx, year) => (
        <circle
          key={cx}
          cx={cx}
          cy="34"
          r="1.6"
          stroke="none"
          className="art-fade fill-tide"
          style={at(0.4 + year * 0.3)}
        />
      ))}
      <Marker x={30} y={34} h={19} r={3.5} order={place(1.6)} />
      <g className="art-fade" style={at(2.2)}>
        <path d="M33 34h14" strokeDasharray="2 4" className="art-flow" style={loop({ dur: 5 })} />
      </g>
    </Mark>
  );
}
