import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

/**
 * One sign per research principle, in the order of research.principles in
 * src/content/research.ts. They sit above each principle's title, so they
 * carry no label. Each draws what its principle says, and nothing more:
 *
 * 0. No heritable genome editing: a culture dish holding a few cells, since
 *    the research is confined to cells and tissues outside the body. The
 *    cells float a little in the dish.
 * 1. Consent you can withdraw: a signed sheet with a seal that stays lit.
 * 2. Publish what we find: an open book, and a line carried onward from it.
 * 3. Independent ethical review: a balance, level, with a glint at its pivot.
 *
 * `order` offsets the arrival so that a list of them plays in sequence.
 */
export function PrincipleMark({
  index,
  order = 0,
  className,
}: {
  index: number;
  order?: number;
  className?: string;
}) {
  const at = (n: number) => step(order + n);

  if (index === 0) {
    return (
      <Mark className={className}>
        <ellipse cx="24" cy="25" rx="20" ry="8" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M4 25v6a20 8 0 0 0 40 0v-6"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.5)}
        />
        <g className="art-float" style={{ ...loop({ dur: 9 }), "--art-lift": "-1px" } as CSSProperties}>
          {[
            [14.5, 25.5],
            [24.5, 23.5],
            [33.5, 26],
          ].map(([cx, cy], n) => (
            <circle
              key={cx}
              cx={cx}
              cy={cy}
              r="3.5"
              pathLength={1}
              className="art-draw"
              style={at(1.2 + n * 0.3)}
            />
          ))}
        </g>
      </Mark>
    );
  }

  if (index === 1) {
    return (
      <Mark className={className}>
        <rect x="12" y="5" width="24" height="34" rx="2.5" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M17 12h14M17 17h14M17 22h9"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.8)}
        />
        <path
          d="M17 31.5c1.2-2.6 2.6-2.6 3.4 0s2.2 2.6 3.4 0"
          pathLength={1}
          className="art-draw"
          style={at(1.4)}
        />
        {/* The seal sits inside the sheet, so no line runs under its wash. */}
        <g className="art-breathe" style={{ ...loop({ dur: 8 }), "--art-low": 0.6 } as CSSProperties}>
          <g className="art-rise" style={at(2)}>
            <circle cx="30.5" cy="31.5" r="4" className="fill-white/70" />
            <circle cx="30.5" cy="31.5" r="1.5" stroke="none" className="fill-tide" />
          </g>
        </g>
      </Mark>
    );
  }

  if (index === 2) {
    return (
      <Mark className={className}>
        <path
          d="M24 17c-5-3-12-3-18-1v23c6-2 13-2 18 1c5-3 12-3 18-1V16c-6-2-13-2-18 1v23"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path
          d="M10 23c3.5-1 7.5-1 10 0M10 28c3.5-1 7.5-1 10 0M28 23c2.5-1 6.5-1 10 0M28 28c2.5-1 6.5-1 10 0"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <g opacity="0.55" className="art-fade" style={at(2)}>
          <path
            d="M31 11.5c4-3.5 8.5-6 14-7.5"
            strokeDasharray="3 5"
            className="art-flow"
            style={loop({ dur: 4 })}
          />
        </g>
      </Mark>
    );
  }

  if (index === 3) {
    return (
      <Mark className={className}>
        <path d="M24 12v27M17 39h14" pathLength={1} className="art-draw" style={at(0)} />
        <path d="M10 12h28" pathLength={1} className="art-draw" style={at(0.6)} />
        <path
          d="M10 12v11M38 12v11"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.1)}
        />
        <path
          d="M4 23h12a6 4 0 0 1-12 0M32 23h12a6 4 0 0 1-12 0"
          pathLength={1}
          className="art-draw"
          style={at(1.5)}
        />
        <g className="art-breathe" style={{ ...loop({ dur: 7 }), "--art-low": 0.55 } as CSSProperties}>
          <circle cx="24" cy="12" r="2.6" className="art-rise fill-white/70" style={at(2.2)} />
        </g>
      </Mark>
    );
  }

  return null;
}
