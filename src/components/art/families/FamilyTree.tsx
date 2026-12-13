import { useId } from "react";
import { Glints, Horizon, Plate, Sun, step } from "../primitives";

/* The canvas is 400 x 300, cropped to the scene. The far horizon is at y = 168. */
const HORIZON = 168;
const SUN_X = 318;

type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];

const round = (value: number) => Math.round(value * 10) / 10;

/** A point on a cubic curve. */
function pointAt([p0, p1, p2, p3]: Curve, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    round(a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0]),
    round(a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]),
  ];
}

/** The direction of a cubic curve at t, in degrees, as SVG measures rotation. */
function angleAt([p0, p1, p2, p3]: Curve, t: number): number {
  const u = 1 - t;
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  return round((Math.atan2(dy, dx) * 180) / Math.PI);
}

const path = ([p0, p1, p2, p3]: Curve) =>
  `M${p0[0]} ${p0[1]}C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`;

/* The trunk: one slender curve from the near shore up to the leading shoot. */
const TRUNK: Curve = [
  [112, 241],
  [111, 196],
  [114, 150],
  [115, 104],
];

/*
 * The branches, lowest first, alternating left and right. Each leaves the
 * trunk at `at` (a point on the trunk's curve, so every joint is exact) and
 * curves upward, toward the light; its shape is given relative to that
 * point. The lower four carry a second, smaller leaf partway along, on the
 * side that faces up.
 */
const BRANCHES = [
  { at: 0.25, shape: [[-10, -4], [-24, -12], [-32, -28]], mid: true },
  { at: 0.32, shape: [[10, -3], [25, -10], [33, -26]], mid: true },
  { at: 0.45, shape: [[-9, -5], [-21, -16], [-27, -34]], mid: true },
  { at: 0.52, shape: [[9, -4], [22, -14], [29, -32]], mid: true },
  { at: 0.66, shape: [[-7, -5], [-14, -15], [-17, -28]], mid: false },
  { at: 0.72, shape: [[7, -5], [15, -14], [19, -26]], mid: false },
] as const;

const branches = BRANCHES.map(({ at, shape, mid }) => {
  const start = pointAt(TRUNK, at);
  const [c1, c2, end] = shape.map(([dx, dy]): Point => [start[0] + dx, start[1] + dy]);
  const curve: Curve = [start, c1, c2, end];
  const left = shape[2][0] < 0;
  return {
    d: path(curve),
    tip: { at: curve[3], angle: angleAt(curve, 1) },
    // A smaller leaf partway along, turned 38 degrees toward the sky.
    side: mid ? { at: pointAt(curve, 0.55), angle: angleAt(curve, 0.55) + (left ? 38 : -38) } : null,
  };
});

const CROWN = { at: TRUNK[3], angle: angleAt(TRUNK, 1) };

/* A leaf, drawn from its stem along +x: 15 long and 7 wide. */
const LEAF = "M0 0C4-4.5 10.5-4.5 15 0C10.5 4.5 4 4.5 0 0Z";

/* The transform sits on a group that never animates, so no arrival can override it. */
function Leaf({
  at,
  angle,
  size = 1,
  order,
}: {
  at: Point;
  angle: number;
  size?: number;
  order: number;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle}) scale(${size})`}>
      <path d={LEAF} stroke="none" className="art-fade fill-white/70" style={step(order)} />
      <path
        d={LEAF}
        strokeWidth={size === 1 ? undefined : round(1.5 / size)}
        pathLength={1}
        className="art-draw"
        style={step(order)}
      />
    </g>
  );
}

/**
 * The /families opening: a young tree on the near shore, rooted in it, its
 * branches reaching toward the dawn half risen on the far horizon. A family
 * tree, drawn the way every line on the site is drawn: one pen, no people.
 *
 * - The roots, faint below the shore, are what is put in place now: the
 *   people you love, provided for. They are in place, so they do not move.
 * - The branches grow toward the light. The sun is light arriving: it stands
 *   for the possibility kept open, never for anything achieved, and nothing
 *   in the picture reaches it. The tree stays on its own shore.
 *
 * Near things sit low and to the left, far things high and to the right, so
 * the picture reads forward, toward the sun. The far horizon starts clear on
 * the left, beside the words, and never crosses the tree.
 *
 * It accompanies the page's opening words and repeats none of their facts,
 * so it carries no label.
 *
 * Motion: the shore and the horizon draw, then the roots and the trunk, the
 * branches from the lowest up, and the leaves; the sun rises last and its
 * light reaches across the water. Afterwards only the light moves: the halo
 * breathes and the glints shimmer. The tree is still.
 */
export function FamilyTree({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  const base = TRUNK[0];
  const root = `M${base[0]} ${base[1] + 1}`;

  return (
    <Plate viewBox="0 80 400 188" className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the water as it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      {/* The dawn, half risen on the far horizon. Drawn first, so the horizon stays whole across its halo. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN_X} cy={HORIZON} r={28} rise={12} edge order={5} />
      </g>
      <Horizon y={HORIZON} from={168} to={400} fade="start" order={0.5} />
      <Glints cx={SUN_X} top={179} rows={4} order={5.5} />

      {/* The near shore the tree stands on. */}
      <path
        d="M24 246c50-6 120-7 192-3"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />

      {/* The roots, faint, below the shore: in place, and still. */}
      <path
        d={`${root}c-5 6-14 10-26 12${root}c4 7 12 10 24 12${root}c0 6 1 11 0 16`}
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />

      {/* The trunk, slender and a little curved, up to the leading shoot. */}
      <path d={path(TRUNK)} pathLength={1} className="art-draw" style={step(1)} />

      {/* The branches, from the lowest up. */}
      {branches.map((branch, index) => (
        <path
          key={branch.d}
          d={branch.d}
          pathLength={1}
          className="art-draw"
          style={step(2 + index * 0.25)}
        />
      ))}

      {/* A leaf at the end of every branch, smaller ones along the lower branches, and one on the leading shoot. */}
      {branches.map((branch, index) => (
        <g key={branch.d}>
          {branch.side ? (
            <Leaf at={branch.side.at} angle={branch.side.angle} size={0.72} order={2.8 + index * 0.25} />
          ) : null}
          <Leaf at={branch.tip.at} angle={branch.tip.angle} order={3 + index * 0.25} />
        </g>
      ))}
      <Leaf at={CROWN.at} angle={CROWN.angle} order={4.5} />
    </Plate>
  );
}
