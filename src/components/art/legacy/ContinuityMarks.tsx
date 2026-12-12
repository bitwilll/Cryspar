import { useId } from "react";
import { Horizon, Mark, Sun, step } from "../primitives";

/**
 * One sign for each kind of continuity, in the order of `continuity` in
 * src/content/legacy.ts. They echo the two branches of `OnePlanTwoBranches`
 * at the top of the page, and accompany each column's heading, so they carry
 * no label.
 *
 * - What you put in place now: a solid line that ends in a small, steady
 *   light. It is already in place, so it does not move.
 * - What you keep open: a line still being drawn, toward the dawn half risen
 *   on a short horizon. The dawn is light arriving, not anything achieved:
 *   nothing comes back along the line.
 *
 * Motion: the two draw in turn. Afterwards only the dawn's halo breathes:
 * one moving thing per mark, and here it is the light.
 */
export function ContinuityMark({
  kind,
  index = 0,
  className,
}: {
  kind: "now" | "open";
  /** The column's position, so the two draw in order. */
  index?: number;
  className?: string;
}) {
  const sky = useId();
  /* Each sign starts two places after the one before it and takes two. */
  const order = (part: number) => index * 2 + part;

  if (kind === "now") {
    return (
      <Mark className={className}>
        <path d="M5 24h23" pathLength={1} className="art-draw" style={step(order(0))} />
        {/* A steady glow around the light: drawn once, then still. */}
        <circle
          cx="36"
          cy="24"
          r="7.5"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={step(order(1))}
        />
        <circle
          cx="36"
          cy="24"
          r="3.5"
          stroke="none"
          className="art-rise fill-tide"
          style={step(order(1.5))}
        />
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="48" height="31" />
        </clipPath>
      </defs>
      <Horizon y={31} from={20} to={46} order={order(0)} />
      {/* The way there, still being drawn. */}
      <path d="M4 26h15" strokeDasharray="3 3" className="art-fade" style={step(order(0.5))} />
      <g clipPath={`url(#${sky})`}>
        <Sun cx={34} cy={31} r={8} halo={1.5} order={order(1.5)} edge />
      </g>
    </Mark>
  );
}
