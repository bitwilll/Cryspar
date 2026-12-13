import type { CSSProperties } from "react";
import type { HowItWorksPartId } from "@/content/types";
import { cn } from "@/lib/cn";
import { Mark, Marker, loop, step } from "../primitives";

/** The scattered dots of a glass, inside the round at the foot of the at-the-time sign. */
const GLASS_DOTS = [
  [21.3, 34.6],
  [26.4, 34.2],
  [23.9, 37.6],
  [20.4, 39.4],
  [27.3, 39.8],
  [24.2, 41.4],
] as const;

/**
 * One sign for each part of the path, in the order of the page, echoing the
 * opening drawing. They accompany each part's title, so they carry no label,
 * and they stay cool: the opening drawing and the closing carry the light.
 *
 * - What you arrange in life: a solid path rising a little, with two marker
 *   posts set along it. The steps are in place, so nothing moves.
 * - What happens at the time: a level surface, a short scale going down from
 *   it, and a round of glass at the foot, held still. Nothing below the
 *   surface moves.
 * - How care continues: three lines, solid where they begin, carried onward
 *   in travelling dashes. The care, the plan and the research go on together.
 *
 * Motion: each sign draws itself in a few steps; `order` offsets the start so
 * a row of them plays in sequence. Afterwards only the dashes of the third
 * keep travelling, left to right.
 */
export function PartMark({
  part,
  order = 0,
  className,
  play,
}: {
  part: HowItWorksPartId;
  order?: number;
  className?: string;
  play?: boolean;
}) {
  const at = (index: number) => step(order + index);

  if (part === "in-life") {
    return (
      <Mark className={className} play={play}>
        <path d="M5 38.5L43 31.5" pathLength={1} className="art-draw" style={at(0)} />
        <Marker x={17} y={36.3} h={17} r={3.5} order={order + 1} />
        <Marker x={32} y={33.5} h={13} r={3} order={order + 1.6} />
      </Mark>
    );
  }

  if (part === "at-the-time") {
    return (
      <Mark className={className} play={play}>
        <path d="M6 12.5h36" opacity="0.7" pathLength={1} className="art-draw" style={at(0)} />
        <path d="M24 12.5V29" pathLength={1} className="art-draw" style={at(0.6)} />
        <path
          d="M24 17.5h4.5M24 22h4.5M24 26.5h4.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.2)}
        />
        <circle
          cx="24"
          cy="37.5"
          r="8.5"
          stroke="none"
          className="art-fade fill-white/70"
          style={at(1.8)}
        />
        <circle
          cx="24"
          cy="37.5"
          r="8.5"
          transform="rotate(-90 24 37.5)"
          pathLength={1}
          className="art-draw"
          style={at(1.8)}
        />
        <g stroke="none" className="fill-tide">
          {GLASS_DOTS.map(([x, y], index) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r="1.15"
              className="art-rise"
              style={{ ...at(2.4 + index * 0.15), "--art-rise": "3px" } as CSSProperties}
            />
          ))}
        </g>
      </Mark>
    );
  }

  /* How care continues: three strands, carried on together. */
  return (
    <Mark className={className} play={play}>
      {[14, 24, 34].map((y, index) => (
        <g key={y} opacity={index === 1 ? 1 : 0.55}>
          <path d={`M5 ${y}h13`} pathLength={1} className="art-draw" style={at(index * 0.5)} />
          <g className="art-fade" style={at(1.5 + index * 0.3)}>
            {/* "3 5" repeats every 8, so the 24-unit travel of art-flow has no seam. */}
            <path
              d={`M21 ${y}h22`}
              strokeDasharray="3 5"
              className="art-flow"
              style={loop({ dur: 4.5, delay: -index * 1.2 })}
            />
          </g>
        </g>
      ))}
    </Mark>
  );
}

/**
 * The line from one part's sign to the next in the overview: solid between
 * the parts, and carried onward in travelling dashes after the last. Drawn at
 * one unit to one pixel whatever length it is given: the canvas is longer
 * than any row or column, anchored at its start, and the element cuts it off.
 * Give the element its length with classes.
 */
export function PartLink({
  order = 0,
  direction,
  onward = false,
  className,
}: {
  /** Position in the arrival, after the sign it leaves from. */
  order?: number;
  direction: "across" | "down";
  /** After the last part: the line goes on in travelling dashes. */
  onward?: boolean;
  className?: string;
}) {
  const across = direction === "across";
  const d = across ? "M1 24h359" : "M24 1v479";
  return (
    <svg
      viewBox={across ? "0 0 360 48" : "0 0 48 480"}
      preserveAspectRatio={across ? "xMinYMid slice" : "xMidYMin slice"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={cn("art flex-none text-tide", across ? "h-12" : "w-12", className)}
    >
      {onward ? (
        <g className="art-fade" style={step(order)}>
          <path
            d={d}
            opacity="0.55"
            strokeDasharray="3 9"
            className="art-flow"
            style={loop({ dur: 6 })}
          />
        </g>
      ) : (
        <path
          d={d}
          opacity="0.45"
          pathLength={1}
          className="art-draw"
          style={{ ...step(order), "--art-dur": "1s" } as CSSProperties}
        />
      )}
    </svg>
  );
}
