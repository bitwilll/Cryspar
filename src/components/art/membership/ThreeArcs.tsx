import { useId } from "react";
import { Glints, Plate, Sun, loop, step } from "../primitives";

/**
 * Far-off birds in the band between the first two arcs: [x, y, size,
 * wingbeat delay]. Each stays clear of both arcs through its whole glide.
 */
const BIRDS: Array<[number, number, number, number]> = [
  [148, 100, 0.85, 0],
  [132, 114, 0.7, -1.1],
  [122, 132, 0.6, -0.5],
];

/** The part of a circle about (cx, cy) above the horizon, drawn from left to right over the top. */
function above(cx: number, cy: number, r: number, horizon: number) {
  const half = Math.sqrt(r * r - (horizon - cy) ** 2);
  return `M${(cx - half).toFixed(2)} ${horizon}A${r} ${r} 0 1 1 ${(cx + half).toFixed(2)} ${horizon}`;
}

/**
 * The membership page's opening plate: the sun rising on the horizon inside
 * three arcs, one within the next. Three memberships, each holding the one
 * before it, around the same light, and a few birds crossing the sky inside
 * them. It accompanies the ledger below, so it carries no label.
 *
 * The sun stands a little higher here than on the home page's horizon, one
 * step in the light rising through the site.
 *
 * Motion: the horizon draws first, then the arcs from the inside out, then
 * the sun arrives and the birds after it. The sun's halo breathes and its
 * light shimmers on the water; the birds glide and beat their wings.
 */
export function ThreeArcs({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  const cx = 200;
  const horizon = 196;
  /** The sun's centre, a little above the horizon. The arcs share it. */
  const cy = 186;
  const arcs = [
    { r: 72, opacity: 1 },
    { r: 120, opacity: 0.55 },
    { r: 168, opacity: 0.3 },
  ];

  return (
    <Plate className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={horizon} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${sky})`}>
        <Sun cx={cx} cy={cy} r={30} order={7} />
        <path
          d={above(cx, cy, 30, horizon)}
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(7)}
        />
      </g>

      {arcs.map(({ r, opacity }, index) => (
        <path
          key={r}
          d={above(cx, cy, r, horizon)}
          opacity={opacity}
          pathLength={1}
          className="art-draw"
          style={step(2 + index * 2)}
        />
      ))}

      <g className="art-glide" style={loop({ dur: 24 })}>
        {BIRDS.map(([x, y, size, delay], index) => (
          <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
            <g className="art-flap" style={loop({ dur: 2.6 + index * 0.3, delay })}>
              <path
                d="M-9 0q4.5-6 9-1q4.5-5 9 1"
                opacity={0.85 - index * 0.15}
                className="art-fade"
                style={step(9 + index * 0.6)}
              />
            </g>
          </g>
        ))}
      </g>

      <line
        x1="0"
        y1={horizon}
        x2="400"
        y2={horizon}
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <Glints cx={cx} top={208} rows={5} order={8} />
    </Plate>
  );
}
