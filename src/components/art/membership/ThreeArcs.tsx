import { useId } from "react";
import { Glints, Plate, Sun, step } from "../primitives";

/**
 * The membership page's opening plate: the low sun on the horizon with three
 * arcs over it, one inside the next. Three memberships, each holding the one
 * before it. It accompanies the ledger below, so it carries no label.
 *
 * Motion: the horizon draws first, then the arcs from the inside out, then
 * the sun arrives. Its halo breathes and its light shimmers on the water.
 */
export function ThreeArcs({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  const cx = 200;
  const horizon = 196;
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
        <Sun cx={cx} cy={horizon} r={30} order={7} />
        <path
          d={`M${cx - 30} ${horizon}a30 30 0 0 1 60 0`}
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(7)}
        />
      </g>

      {arcs.map(({ r, opacity }, index) => (
        <path
          key={r}
          d={`M${cx - r} ${horizon}a${r} ${r} 0 0 1 ${r * 2} 0`}
          opacity={opacity}
          pathLength={1}
          className="art-draw"
          style={step(2 + index * 2)}
        />
      ))}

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
