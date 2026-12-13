import { useId, type CSSProperties } from "react";
import { Glints, Horizon, Plate, Stars, Sun, loop, step } from "../primitives";

/** The horizon the scene stands on. */
const HORIZON = 128;

/** The low sun on the horizon, behind the last mark. */
const SUN = { cx: 322, r: 26 };

/**
 * The marks, in the order of the topics: [x, waterline y, size]. One line of
 * moorings across the bay, seen a little from its near end: each mark is
 * smaller, closer to the next and nearer the horizon than the one before it,
 * as far things are, and the line bows a little, as a mooring line does. The
 * last stands under the sun, just below its light on the water.
 */
const MARKS: ReadonlyArray<readonly [number, number, number]> = [
  [44, 246, 2],
  [100, 240, 1.85],
  [151, 233, 1.71],
  [199, 225, 1.58],
  [243, 217, 1.46],
  [284, 209, 1.35],
  [322, 202, 1.25],
];

type Point = readonly [number, number];

/**
 * The topmark each mark carries, drawn at size 1 about (0, -22), and the top
 * of the staff that holds it. As on real sea marks, each has its own shape,
 * so no two are mistaken for each other: a ball, a cone, a can, a diamond, a
 * cross, two balls and a cone pointing down. `balls` are circles [x, y, r];
 * `shape` is a closed outline; `lines` are open strokes.
 */
const TOPMARKS: ReadonlyArray<{
  staff: number;
  balls?: ReadonlyArray<readonly [number, number, number]>;
  shape?: readonly Point[];
  lines?: ReadonlyArray<readonly [Point, Point]>;
}> = [
  { staff: -20.2, balls: [[0, -22, 1.8]] },
  { staff: -19.8, shape: [[-2.4, -19.8], [0, -24.2], [2.4, -19.8]] },
  { staff: -19.8, shape: [[-2, -19.8], [-2, -23.8], [2, -23.8], [2, -19.8]] },
  { staff: -19.6, shape: [[0, -19.6], [2.4, -22], [0, -24.4], [-2.4, -22]] },
  {
    staff: -22,
    lines: [
      [[-2, -24], [2, -20]],
      [[2, -24], [-2, -20]],
    ],
  },
  {
    staff: -19.5,
    balls: [
      [0, -20.9, 1.4],
      [0, -23.9, 1.4],
    ],
  },
  { staff: -19.8, shape: [[-2.4, -24.2], [0, -19.8], [2.4, -24.2]] },
];

/** Light lying level on the water, clear of the marks: faint, and still. */
const WATER = "M14 158h40M36 176h22M120 168h32M196 172h26M18 284h52M150 278h40M272 266h56";

const r1 = (value: number) => Math.round(value * 10) / 10;

/**
 * One sea mark at [x, y] and `size`: a pillar buoy, its float riding the
 * water and a tower on it, banded, with its topmark on a short staff; where
 * it meets the water, and its reflection.
 */
function SeaMark({ x, y, size, index }: { x: number; y: number; size: number; index: number }) {
  const at = (dx: number, dy: number) => `${r1(x + dx * size)} ${r1(y + dy * size)}`;
  const across = (half: number, dy: number) => `M${at(-half, dy)}H${r1(x + half * size)}`;
  const float = `M${at(-8, 0)}C${at(-8, -2.6)} ${at(-7.2, -3.6)} ${at(-5.6, -3.6)}H${r1(x + 5.6 * size)}C${at(7.2, -3.6)} ${at(8, -2.6)} ${at(8, 0)}Z`;
  const tower = `M${at(-4.4, -3.6)}L${at(-2.6, -15.5)}H${r1(x + 2.6 * size)}L${at(4.4, -3.6)}Z`;
  const top = TOPMARKS[index % TOPMARKS.length];

  return (
    <g
      className="art-drift"
      style={{ ...loop({ dur: 11 + (index % 3) * 2, delay: -index * 1.7 }), "--art-shift": "1.2px" } as CSSProperties}
    >
      <g className="art-rise" style={{ ...step(1 + index * 0.4, 0.9), "--art-rise": "5px" } as CSSProperties}>
        <path d={across(11, 0.3)} opacity="0.55" />
        <path d={`${across(5.5, 4.2)}${across(3, 7.8)}`} opacity="0.3" />
        <path d={tower} className="fill-white/70" />
        <path d={across(3.5, -9.5)} opacity="0.55" />
        <path d={float} className="fill-white/70" />
        <path d={`M${at(0, -15.5)}V${r1(y + top.staff * size)}`} />
        {top.balls?.map(([dx, dy, r]) => (
          <circle
            key={dy}
            cx={r1(x + dx * size)}
            cy={r1(y + dy * size)}
            r={r1(r * size)}
            className="fill-white/70"
          />
        ))}
        {top.shape ? (
          <path d={`M${top.shape.map(([dx, dy]) => at(dx, dy)).join("L")}Z`} className="fill-white/70" />
        ) : null}
        {top.lines ? <path d={top.lines.map(([a, b]) => `M${at(...a)}L${at(...b)}`).join("")} /> : null}
      </g>
    </g>
  );
}

/**
 * The opening plate of /questions: a line of moorings across still water at
 * first light, seven sea marks, one for each topic below, each with its own
 * topmark, so no two are mistaken for each other. A sea mark is something to
 * steer by: moored, it holds its place, as each answer here holds to its
 * source. The line runs out across the bay, and the last mark stands under
 * the sun, low on the horizon behind it. The sun is light arriving, never a
 * place reached. The drawing stands beside the page's heading and adds
 * nothing the words do not say, so it carries no label.
 *
 * Motion: the horizon draws, the marks settle onto the water from the
 * nearest outward, in the order of the topic index below, the stars give
 * way, and the sun comes up, last to arrive. Then the marks swing a little
 * at their moorings, and the sun's halo and its light on the water breathe:
 * two slow ideas, no more.
 */
export function Moorings({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();

  return (
    <Plate className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      <Stars
        stars={[
          [58, 40, 1],
          [128, 20, 0.8],
          [204, 52, 0.9],
        ]}
        order={1}
      />

      {/* The sun first, so its wash leaves the horizon whole. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN.cx} cy={HORIZON + 2} r={SUN.r} rise={10} edge order={2.5} />
      </g>

      <Horizon y={HORIZON} />

      <path d={WATER} opacity="0.3" pathLength={1} className="art-draw" style={step(0.5)} />
      <Glints cx={SUN.cx} top={138} rows={3} spread={0.9} order={4.5} />

      {MARKS.map(([x, y, size], index) => (
        <SeaMark key={x} x={x} y={y} size={size} index={index} />
      ))}
    </Plate>
  );
}
