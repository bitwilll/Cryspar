import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

type Point = readonly [number, number];

/**
 * One sign per frontier of gene editing, by the id of the item in
 * research.frontier. They sit above each item's title, so they carry no
 * label. Each shows work under way, never the thing achieved: something has
 * been reached, and the rest is a line still being drawn.
 *
 * - repair: a cell with damage in it, drawn faint. Editing, the one tool that
 *   exists, comes in solid; the tools still to be built come in as dashes
 *   travelling toward it.
 * - delivery: a path that has reached the first cell of many, and dashes
 *   travelling on along the row toward the cells it has yet to reach.
 * - structure: a web of connections. The links still to be mapped are dashed
 *   in, not erased, and a ring keeps reaching out from the centre, as a
 *   measurement reads the web.
 *
 * `order` offsets the arrival so that a row of them plays in sequence.
 */
export function FrontierMark({
  id,
  order = 0,
  className,
}: {
  id: string;
  order?: number;
  className?: string;
}) {
  const at = (n: number) => step(order + n);

  if (id === "repair") {
    return (
      <Mark className={className}>
        <circle cx="31" cy="24" r="13" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M31 11.5l-2 6.5 3.5 5-3.5 5.5 2 7"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <path d="M3 24h12" pathLength={1} className="art-draw" style={at(1.5)} />
        <g opacity="0.55" className="art-fade" style={at(2.5)}>
          <path
            d="M5 7.5l11.5 8M5 40.5l11.5-8"
            strokeDasharray="3 5"
            className="art-flow"
            style={loop({ dur: 4 })}
          />
        </g>
      </Mark>
    );
  }

  if (id === "delivery") {
    const cells = [13, 24, 35].flatMap((y) => [21, 32, 43].map((x) => [x, y] as const));
    return (
      <Mark className={className}>
        <g opacity="0.55" className="art-fade" style={at(2)}>
          <path d="M26 24H47" strokeDasharray="3 5" className="art-flow" style={loop({ dur: 4 })} />
        </g>
        <g opacity="0.3">
          {cells
            .filter(([x, y]) => !(x === 21 && y === 24))
            .map(([x, y], n) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="3.5"
                pathLength={1}
                className="art-draw"
                style={at(n * 0.2)}
              />
            ))}
        </g>
        <path d="M2 24h14.5" pathLength={1} className="art-draw" style={at(1)} />
        <circle cx="21" cy="24" r="3.5" pathLength={1} className="art-draw" style={at(1.5)} />
      </Mark>
    );
  }

  /* structure */
  const nodes: Record<string, Point> = {
    a: [8, 27],
    b: [18, 12],
    c: [23, 29],
    d: [35, 12],
    e: [40, 31],
    f: [28, 41],
  };
  const kept = ["ab", "ac", "bc", "bd", "cd", "ce", "ef"];
  const toMap = ["de", "cf", "af"];
  const line = (pair: string) => {
    const [x1, y1] = nodes[pair[0]];
    const [x2, y2] = nodes[pair[1]];
    return `M${x1} ${y1}L${x2} ${y2}`;
  };
  return (
    <Mark className={className}>
      <circle
        cx="23"
        cy="29"
        r="12"
        className="art-ripple"
        style={{ ...loop({ dur: 7 }), "--art-high": 0.5, "--art-rest": 0.3 } as CSSProperties}
      />
      <path d={kept.map(line).join("")} opacity="0.8" pathLength={1} className="art-draw" style={at(0)} />
      <g opacity="0.55" className="art-fade" style={at(2)}>
        <path d={toMap.map(line).join("")} strokeDasharray="2 3" />
      </g>
      <g className="fill-white/70">
        {Object.entries(nodes).map(([key, [cx, cy]]) => (
          <circle key={key} cx={cx} cy={cy} r="2.3" className="art-rise" style={at(1)} />
        ))}
      </g>
    </Mark>
  );
}
