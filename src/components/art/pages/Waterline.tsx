import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Plate, loop, step } from "../primitives";
import { Reveal } from "../Reveal";

/**
 * Light on the water under a horizon, as [x, row, half-length]. Row 0 is just
 * under the line; dashes are longer and fainter toward the viewer, and closer
 * together near the middle of the band.
 */
const dashes: Array<[number, 0 | 1 | 2, number]> = [
  [600, 0, 10],
  [566, 0, 6],
  [640, 0, 7],
  [520, 0, 5],
  [690, 0, 5],
  [462, 0, 4],
  [752, 0, 4],
  [380, 0, 4],
  [838, 0, 3],
  [268, 0, 3],
  [954, 0, 3],
  [120, 0, 3],
  [1090, 0, 3],
  [586, 1, 16],
  [668, 1, 13],
  [524, 1, 12],
  [742, 1, 10],
  [448, 1, 9],
  [826, 1, 8],
  [352, 1, 8],
  [930, 1, 7],
  [232, 1, 6],
  [1040, 1, 6],
  [90, 1, 5],
  [1150, 1, 5],
  [618, 2, 26],
  [536, 2, 19],
  [716, 2, 18],
  [446, 2, 15],
  [808, 2, 14],
  [340, 2, 12],
  [916, 2, 11],
  [214, 2, 9],
  [1030, 2, 9],
];

const rowY = [11, 20, 30];
const rowOpacity = [0.62, 0.44, 0.3];

/** The dashes shimmer in a few groups, each on its own slow beat. */
const beats = [
  { dur: 6, delay: 0 },
  { dur: 7.5, delay: -2.5 },
  { dur: 9, delay: -5 },
  { dur: 6.5, delay: -4 },
  { dur: 8, delay: -1.5 },
];

/**
 * The footer's top edge: a drawn horizon with light on the water under it.
 * No sun and no ripples, so it does not repeat the closing scene above it.
 * It is drawn at its real size and cropped to the page width from the middle,
 * so the pen weight is the same on a phone and on a wide screen.
 *
 * Motion: the horizon opens from the middle outward, the dashes follow it,
 * and then they shimmer.
 */
export function Waterline({ className }: { className?: string }) {
  return (
    <Reveal
      className={cn(
        "relative h-9 overflow-hidden",
        "[mask-image:linear-gradient(90deg,transparent,#000_2.5rem,#000_calc(100%-2.5rem),transparent)]",
        className,
      )}
    >
      <div className="absolute top-0 left-1/2 w-[1200px] -translate-x-1/2">
        <Plate viewBox="0 0 1200 36">
          <g opacity="0.5">
            <path
              d="M600 2H0"
              pathLength={1}
              className="art-draw"
              style={{ ...step(0), "--art-dur": "1.8s" } as CSSProperties}
            />
            <path
              d="M600 2h600"
              pathLength={1}
              className="art-draw"
              style={{ ...step(0), "--art-dur": "1.8s" } as CSSProperties}
            />
          </g>
          {beats.map((beat, group) => (
            <g key={group} className="art-breathe" style={loop(beat)}>
              {dashes.map(([x, row, half], index) =>
                index % beats.length === group ? (
                  <path
                    key={index}
                    d={`M${x - half} ${rowY[row]}h${half * 2}`}
                    opacity={rowOpacity[row]}
                    pathLength={1}
                    className="art-draw"
                    style={step(1 + Math.round(Math.abs(x - 600) / 80))}
                  />
                ) : null,
              )}
            </g>
          ))}
        </Plate>
      </div>
    </Reveal>
  );
}
