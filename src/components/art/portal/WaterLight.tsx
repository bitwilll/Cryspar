import type { CSSProperties } from "react";
import { loop, step } from "../primitives";

/**
 * Light on still water, for the portal's plates: the same level dashes as the
 * shared `Glints`, in the same places, shimmering the same way.
 *
 * It differs in one thing. Each dash states the length of its own arrival, so
 * it draws in the usual 1.4 seconds; inside `Glints` the dash inherits the
 * timing of the shimmer around it and takes five to eight seconds to draw.
 */
export function WaterLight({
  cx,
  top,
  rows = 3,
  spread = 1,
  order = 0,
}: {
  /** The x of the light the dashes sit under. */
  cx: number;
  /** The y of the first dash, just under the horizon. */
  top: number;
  rows?: number;
  /** Scales the width of the dashes. */
  spread?: number;
  /** Position of the first dash in the drawing's arrival. */
  order?: number;
}) {
  return (
    <g>
      {Array.from({ length: rows }, (_, row) => {
        const half = (9 + row * row * 2.6 + row * 5) * spread;
        const y = top + row * 9 + row * row * 1.6;
        const shift = (row % 2 === 0 ? 1 : -1) * row * 1.5 * spread;
        return (
          <g key={row} opacity={Math.max(0.25, 0.9 - row * 0.12)}>
            <g className="art-breathe" style={loop({ dur: 5 + (row % 3) * 1.5, delay: -row * 1.3 })}>
              <line
                x1={cx - half + shift}
                x2={cx + half + shift}
                y1={y}
                y2={y}
                pathLength={1}
                className="art-draw"
                style={{ ...step(order + row * 0.6), "--art-dur": "1.4s" } as CSSProperties}
              />
            </g>
          </g>
        );
      })}
    </g>
  );
}
