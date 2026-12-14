import type { CSSProperties } from "react";
import { step } from "../primitives";
import { HEAD, OUTLINE, at, place, type Placement } from "./geometry";

/**
 * The one figure every body drawing shares: a plain, upright outline with a
 * round head and no face, arms a little away from the sides. It is the same
 * path in every drawing, placed at the size the drawing needs, so the series
 * reads as one body.
 *
 * `wash` lays a quiet fill inside the outline (glass in the third stage).
 */
export function BodyFigure({
  placement,
  order = 0,
  opacity,
  wash,
}: {
  placement: Placement;
  /** Position in the drawing's arrival. */
  order?: number;
  /** 0.55 when the figure is seen through something, such as liquid nitrogen. */
  opacity?: number;
  /** A fill class for a wash inside the outline, such as "fill-white/70". */
  wash?: string;
}) {
  const [cx, cy] = at(placement, [HEAD.cx, HEAD.cy]);
  const r = Math.round(HEAD.r * placement.scale * 10) / 10;
  const outline = place(placement, OUTLINE);

  return (
    <g opacity={opacity}>
      {wash ? (
        <g stroke="none" className={`art-fade ${wash}`} style={step(order + 0.5)}>
          <path d={`${outline}Z`} />
          <circle cx={cx} cy={cy} r={r} />
        </g>
      ) : null}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        transform={`rotate(90 ${cx} ${cy})`}
        pathLength={1}
        className="art-draw"
        style={step(order)}
      />
      <path
        d={outline}
        pathLength={1}
        className="art-draw"
        style={{ ...step(order + 0.3, 2) } as CSSProperties}
      />
    </g>
  );
}
