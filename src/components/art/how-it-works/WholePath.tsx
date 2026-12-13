import { useId } from "react";
import { Glints, Horizon, Marker, Onward, Plate, Sun, step } from "../primitives";

/* The canvas is 400 x 300, shown from y = 70, with the horizon at y = 132. */
const HORIZON = 132;
const SUN_X = 318;

type Point = readonly [number, number];
type Cubic = readonly [Point, Point, Point, Point];

const lerp = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Splits a cubic Bézier at t into the part before and the part after. */
function split([p0, p1, p2, p3]: Cubic, t: number): [Cubic, Cubic] {
  const p01 = lerp(p0, p1, t);
  const p12 = lerp(p1, p2, t);
  const p23 = lerp(p2, p3, t);
  const p012 = lerp(p01, p12, t);
  const p123 = lerp(p12, p23, t);
  const mid = lerp(p012, p123, t);
  return [
    [p0, p01, p012, mid],
    [mid, p123, p23, p3],
  ];
}

const pointAt = (curve: Cubic, t: number): Point => split(curve, t)[0][3];
const n = (value: number) => Math.round(value * 10) / 10;
const pathOf = ([p0, p1, p2, p3]: Cubic) =>
  `M${n(p0[0])} ${n(p0[1])}C${n(p1[0])} ${n(p1[1])} ${n(p2[0])} ${n(p2[1])} ${n(p3[0])} ${n(p3[1])}`;

/*
 * The two edges of the path, from below the frame (where the viewer stands)
 * to just short of the horizon, closing in as they go. Solid up to SET (what
 * is arranged in life), then still being drawn (what continues).
 */
const LEFT: Cubic = [
  [30, 300],
  [116, 250],
  [190, 180],
  [231, 138],
];
const RIGHT: Cubic = [
  [150, 300],
  [188, 250],
  [222, 180],
  [239, 138],
];
const SET = 0.58;
const [leftNear, leftFar] = split(LEFT, SET);
const [rightNear, rightFar] = split(RIGHT, SET);

/*
 * Three marker posts along the left edge, each a little further out and so a
 * little smaller: in perspective, a post's height follows the width of the
 * path where it stands.
 */
const POSTS = [0.1, 0.27, 0.43].map((t) => {
  const [x, y] = pointAt(LEFT, t);
  const width = pointAt(RIGHT, t)[0] - x;
  return { x: n(x), y: n(y), h: n(width * 0.4), r: n(Math.max(2.2, width * 0.034)) };
});

/**
 * The opening of /how-it-works: the whole path, seen from where you stand.
 * Near and low, the part you arrange in life: a path with solid edges and
 * marker posts along it, each step set in place. Further out, the path goes
 * on in travelling dashes toward the horizon and the first light: the care
 * that continues, and the possibility kept open.
 *
 * The sun sits on the horizon, as it does on every page's opening; it is
 * light arriving, never an outcome. The path stops short of it, and nothing
 * comes back along it. It accompanies the page title, so it carries no label.
 *
 * Motion: the horizon and the near path draw first, the posts settle along
 * it one by one, the far edges set out, and the sun comes last. Afterwards
 * the dashes keep travelling toward the light (one idea), and the halo
 * breathes and the light shimmers on the water (the other).
 */
export function WholePath({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 70 400 220" className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      {/* The sun first, so the horizon drawn over its halo stays whole. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN_X} cy={HORIZON} r={27} order={4.2} edge />
      </g>
      <Horizon y={HORIZON} from={96} to={400} fade="start" order={0} />
      <Glints cx={SUN_X} top={HORIZON + 11} rows={4} spread={0.9} order={4.8} />

      {/* In life: the near path, solid, and the posts set along it. */}
      <path d={pathOf(leftNear)} pathLength={1} className="art-draw" style={step(0.5, 1.5)} />
      <path d={pathOf(rightNear)} pathLength={1} className="art-draw" style={step(0.8, 1.5)} />
      {POSTS.map((post, index) => (
        <Marker key={post.x} {...post} order={1.6 + index * 0.6} />
      ))}

      {/* What continues: the far path, still being drawn, toward the light. */}
      <Onward d={pathOf(leftFar)} order={3.4} opacity={0.85} />
      <Onward d={pathOf(rightFar)} order={3.6} opacity={0.85} />
    </Plate>
  );
}
