import { Mark, loop, step } from "../primitives";

/**
 * One sign per limit of gene editing, in the order of research.limits. They
 * sit above each limit's title, so they carry no label.
 *
 * 0. Damage it cannot mend: a cell with a crack through it.
 * 1. Delivery: a path that reaches the first cell of many, not the rest.
 * 2. Structure: a web of connections with some of them lost.
 */
export function LimitMark({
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
        {/* Two halves of one cell (centre 24,24, radius 15), parted along the crack. */}
        <path
          d="M22 9.13A15 15 0 0 0 22 38.87"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path
          d="M26 9.13A15 15 0 0 1 26 38.87"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path
          d="M24 9.5l-2.5 7 4.5 6-4.5 7 2.5 9.4"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.5)}
        />
      </Mark>
    );
  }

  if (index === 1) {
    const cells = [13, 24, 35].flatMap((y) => [21, 32, 43].map((x) => [x, y] as const));
    return (
      <Mark className={className}>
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
        <circle cx="21" cy="24" r="3.5" pathLength={1} className="art-draw" style={at(1.5)} />
        <path d="M2 24h14.5" opacity="0.3" pathLength={1} className="art-draw" style={at(1)} />
        <g className="art-fade" style={at(2)}>
          <path d="M2 24h14.5" strokeDasharray="3 5" className="art-flow" style={loop({ dur: 4 })} />
        </g>
      </Mark>
    );
  }

  const nodes: Record<string, [number, number]> = {
    a: [8, 27],
    b: [18, 12],
    c: [23, 29],
    d: [35, 12],
    e: [40, 31],
    f: [28, 41],
  };
  const kept = ["ab", "ac", "bc", "bd", "cd", "ce", "ef"];
  const lost = ["de", "cf", "af"];
  const line = (pair: string) => {
    const [x1, y1] = nodes[pair[0]];
    const [x2, y2] = nodes[pair[1]];
    return `M${x1} ${y1}L${x2} ${y2}`;
  };
  return (
    <Mark className={className}>
      <path d={kept.map(line).join("")} opacity="0.8" pathLength={1} className="art-draw" style={at(0)} />
      <g opacity="0.25" className="art-fade" style={at(2)}>
        <path d={lost.map(line).join("")} />
      </g>
      <g className="fill-white/70">
        {Object.entries(nodes).map(([key, [cx, cy]]) => (
          <circle key={key} cx={cx} cy={cy} r="2.3" className="art-rise" style={at(1)} />
        ))}
      </g>
    </Mark>
  );
}
