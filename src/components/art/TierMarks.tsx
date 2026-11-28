import type { CSSProperties, ReactNode } from "react";
import type { TierId } from "@/content/types";
import { Mark, loop, step } from "./primitives";

/**
 * How far each sign's ink sits from the left edge of the canvas. `flush`
 * moves the drawing left by this much, so that the sign lines up with
 * left-aligned text set under it.
 */
const INSET: Record<TierId, number> = { horizon: 3, meridian: 6.5, continuum: 2.5 };

function Sign({
  tier,
  flush,
  className,
  children,
}: {
  tier: TierId;
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Mark className={className}>
      <g transform={flush ? `translate(${-INSET[tier]} 0)` : undefined}>{children}</g>
    </Mark>
  );
}

/**
 * One sign per membership, drawn from its name. They accompany the tier's
 * name, so they are decorative and carry no label.
 *
 * The three are drawn to the same weight: each is centred on the middle of
 * the canvas, fills it to within a few units, and carries one outlined dawn
 * shape.
 *
 * Motion: each draws itself, then its dawn shape arrives and keeps breathing.
 */
export function TierMark({
  tier,
  flush,
  className,
}: {
  tier: TierId;
  /** Set the ink against the left edge, for a sign above left-aligned text. */
  flush?: boolean;
  className?: string;
}) {
  if (tier === "horizon") {
    /* The sun on the line, and its light on the water: wider toward the viewer. */
    return (
      <Sign tier={tier} flush={flush} className={className}>
        <g stroke="none" className="art-fade" style={step(3)}>
          <path
            d="M11 22a13 13 0 0 1 26 0z"
            className="art-breathe fill-dawn"
            style={{ ...loop({ dur: 8 }), "--art-low": 0.5 } as CSSProperties}
          />
        </g>
        <path d="M4 22h40" pathLength={1} className="art-draw" style={step(0)} />
        <path d="M11 22a13 13 0 0 1 26 0" pathLength={1} className="art-draw" style={step(1)} />
        <path
          d="M19.5 28h9M16 34h14M13 40.5h24"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(2)}
        />
      </Sign>
    );
  }

  if (tier === "meridian") {
    /* A globe's meridian and equator, with noon at the top. */
    return (
      <Sign tier={tier} flush={flush} className={className}>
        {/* Both lines stop at the dawn point, so nothing shows through it. */}
        <path
          d="M28.94 9.76A16.5 16.5 0 1 1 19.06 9.76"
          pathLength={1}
          className="art-draw"
          style={step(0)}
        />
        <path
          d="M27.9 12.05A6.75 16.5 0 1 1 20.1 12.05"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
        <path d="M7.5 25.5h33" opacity="0.55" pathLength={1} className="art-draw" style={step(2)} />
        <g stroke="none" className="art-fade" style={step(3)}>
          <circle
            cx="24"
            cy="9"
            r="4"
            className="art-breathe fill-dawn"
            style={{ ...loop({ dur: 8, delay: -2 }), "--art-low": 0.5 } as CSSProperties}
          />
        </g>
        <circle cx="24" cy="9" r="4" pathLength={1} className="art-draw" style={step(3)} />
      </Sign>
    );
  }

  /*
   * One unbroken line that leaves the dawn point and returns to it. Two equal
   * lobes, 19 wide and 27 tall, crossing at (22.5, 24); the line stops at the
   * edge of the dawn point, so nothing shows through it.
   */
  return (
    <Sign tier={tier} flush={flush} className={className}>
      <path
        d="M41.26 20.01C39.45 6.12 28.02 7.45 22.5 24C16.5 42 3.5 42 3.5 24C3.5 6 16.5 6 22.5 24C28.02 40.55 39.45 41.88 41.26 27.99"
        pathLength={1}
        className="art-draw"
        style={{ ...step(0), "--art-dur": "2s" } as CSSProperties}
      />
      <g stroke="none" className="art-fade" style={step(5)}>
        <circle
          cx="41.5"
          cy="24"
          r="4"
          className="art-breathe fill-dawn"
          style={{ ...loop({ dur: 8, delay: -4 }), "--art-low": 0.5 } as CSSProperties}
        />
      </g>
      <circle cx="41.5" cy="24" r="4" pathLength={1} className="art-draw" style={step(5)} />
    </Sign>
  );
}
