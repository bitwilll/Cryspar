import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

/**
 * One sign per research question, each drawn from the question itself. They
 * sit above the question's title, so they carry no label. They show what is
 * being asked, never an answer.
 *
 * `order` offsets the arrival so that a list of them plays in sequence.
 */
export function AimMark({
  aim,
  order = 0,
  className,
}: {
  aim: string;
  order?: number;
  className?: string;
}) {
  const at = (index: number) => step(order + index);

  if (aim === "cold-tolerance") {
    /* A cell, its nucleus off-centre, with frost beside it. */
    return (
      <Mark className={className}>
        <circle cx="20" cy="28" r="14" pathLength={1} className="art-draw" style={at(0)} />
        <circle
          cx="16.5"
          cy="31"
          r="4.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <g className="art-breathe" style={{ ...loop({ dur: 7 }), "--art-low": 0.5 } as CSSProperties}>
          <path
            d="M38 3v16M31.1 7l13.8 8M31.1 15l13.8-8M35.5 4.5l2.5 2 2.5-2M35.5 17.5l2.5-2 2.5 2"
            pathLength={1}
            className="art-draw"
            style={at(2)}
          />
        </g>
      </Mark>
    );
  }

  if (aim === "cryoprotectant-tolerance") {
    /* A screen: many cells in the glassy scatter of a cryoprotectant; which ones differ? */
    const cells = [11, 24, 37].flatMap((y) => [11, 24, 37].map((x) => [x, y] as const));
    const glass = [
      [17.5, 5],
      [30.5, 17.5],
      [4, 17.5],
      [44, 30.5],
      [17.5, 30.5],
      [30.5, 43],
      [5, 43],
      [44, 4.5],
    ];
    return (
      <Mark className={className}>
        {cells.map(([x, y], index) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="4"
            pathLength={1}
            className="art-draw"
            style={at(index * 0.25)}
          />
        ))}
        <g stroke="none" opacity="0.55" className="art-fade fill-tide" style={at(2)}>
          {glass.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" />
          ))}
        </g>
        <g className="art-breathe" style={loop({ dur: 8 })}>
          <circle cx="37" cy="24" r="2.2" stroke="none" className="art-rise fill-dawn" style={at(3)} />
        </g>
      </Mark>
    );
  }

  if (aim === "test-systems") {
    /* A cell built to report its own health: its light, and the signal it sends. */
    return (
      <Mark className={className}>
        <circle cx="24" cy="24" r="8" pathLength={1} className="art-draw" style={at(0)} />
        <circle
          cx="24"
          cy="24"
          r="15"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <circle
          cx="24"
          cy="24"
          r="14"
          className="art-ripple"
          style={{ ...loop({ dur: 6 }), "--art-high": 0.6, "--art-rest": 0.3 } as CSSProperties}
        />
        <circle cx="24" cy="24" r="3" stroke="none" className="art-rise fill-dawn" style={at(2)} />
      </Mark>
    );
  }

  /* Genome and cell banking: a stored vial holding a short length of DNA. */
  return (
    <Mark className={className}>
      <rect x="15" y="6" width="18" height="5" rx="1.5" pathLength={1} className="art-draw" style={at(0)} />
      <path d="M17 11v23a7 7 0 0 0 14 0V11" pathLength={1} className="art-draw" style={at(0.5)} />
      <g className="art-float" style={{ ...loop({ dur: 9 }), "--art-lift": "-1.5px" } as CSSProperties}>
        <path
          d="M20.5 17c0 4 7 6 7 10s-7 6-7 10"
          pathLength={1}
          className="art-draw"
          style={at(1.5)}
        />
        <path
          d="M27.5 17c0 4-7 6-7 10s7 6 7 10"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
      </g>
    </Mark>
  );
}
