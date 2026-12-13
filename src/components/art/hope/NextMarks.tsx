import type { CSSProperties } from "react";
import { Mark, Marker, Onward, Sun, loop, step } from "../primitives";

/** The three pages /hope sends a reader on to, each with its own sign. */
export type NextMarkKind = "choice" | "steps" | "family";

/**
 * One sign for each page in "From hope to a plan" at the foot of /hope.
 * They sit above each page's name, which says the same, so they carry no
 * label.
 *
 * - Making the choice: one plan, two futures, both provided for. From a
 *   small origin a line forks. One branch runs down, solid, to a filled
 *   point: what is in place whatever comes. The other rises, still being
 *   drawn, toward a dawn point it stops short of: the possibility kept
 *   open, never reached. The same idea as `TwoContinuities`, in a few
 *   strokes.
 * - How it works: every step. A level line past three marker posts, one for
 *   each part (what you arrange in life, what happens at the time, how care
 *   continues), carried on in dashes. A procedure, so it stays cool: no
 *   dawn.
 * - For families: a home with one lit window, on its ground line. The
 *   window is the sign's one warm shape, and it sits on the house's white
 *   wash, so it reads as light on paper, not on sky.
 *
 * Motion: each draws in turn, structure first. Afterwards one thing moves in
 * each: the dawn point's halo breathes (its dashes stay still, as in the
 * legacy page's continuity signs); the dashes past the last post travel on;
 * the window's light rises and falls.
 */
export function NextMark({
  kind,
  index = 0,
  className,
}: {
  kind: NextMarkKind;
  /** The sign's place in the row, so the three draw one after another. */
  index?: number;
  className?: string;
}) {
  const at = (part: number) => step(index * 2.5 + part * 0.8);

  if (kind === "choice") {
    return (
      <Mark className={className}>
        <circle cx="6" cy="30" r="3" stroke="none" className="art-fade fill-tide" style={at(0)} />
        <path d="M9 30h6" pathLength={1} className="art-draw" style={at(0.4)} />
        {/* Provided for: solid, down to a point that is in place. */}
        <path d="M15 30c7 0 9 8 16 8h5" pathLength={1} className="art-draw" style={at(1)} />
        <circle
          cx="39.5"
          cy="38"
          r="3"
          stroke="none"
          className="art-rise fill-tide"
          style={at(1.8)}
        />
        {/* Kept open: still being drawn, toward the light, stopping short of it. */}
        <path
          d="M15 30c7 0 9-10 17-12"
          strokeDasharray="3 3"
          opacity="0.55"
          className="art-fade"
          style={at(1.4)}
        />
        <Sun cx={40} cy={12} r={4} halo={1.7} order={index * 2.5 + 2.4} />
      </Mark>
    );
  }

  if (kind === "steps") {
    return (
      <Mark className={className}>
        <path d="M2 34H28" pathLength={1} className="art-draw" style={at(0)} />
        {/* Set a little further out each time, tall enough to read as posts at 48px. */}
        {[6, 14.5, 25].map((x, post) => (
          <Marker
            key={x}
            x={x}
            y={34}
            h={15}
            r={2.5}
            order={index * 2.5 + (0.6 + post * 0.5) * 0.8}
          />
        ))}
        {/* Care goes on: the line carries on past the last post. */}
        <Onward d="M31 34H46" order={index * 2.5 + 2} dur={5} />
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <path d="M5 40h38" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
      {/* The home: a white wash under walls and a roof. */}
      <path d="M12 40V23l12-10l12 10v17z" stroke="none" className="art-fade fill-white/70" style={at(0.5)} />
      <path d="M12 40V23l12-10l12 10v17" pathLength={1} className="art-draw" style={at(0.5)} />
      {/* The lit window: its light breathes, slowly. */}
      <g
        className="art-breathe"
        style={{ ...loop({ dur: 8 }), "--art-low": 0.6 } as CSSProperties}
      >
        <rect
          x="19"
          y="25"
          width="10"
          height="8.5"
          stroke="none"
          className="art-fade fill-dawn"
          style={at(1.6)}
        />
      </g>
      <path
        d="M19 25h10v8.5h-10z"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(1.2)}
      />
    </Mark>
  );
}
