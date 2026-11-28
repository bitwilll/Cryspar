/**
 * Geometry for the double helix, drawn as two sine strands seen from the side.
 *
 * Strand A sits at y = cy + amp * sin(t) and strand B at y = cy - amp * sin(t),
 * where t runs 2 pi per period from x0. Strand A is nearer the viewer while
 * cos(t) > 0, strand B otherwise, so the near strand changes at every peak and
 * passes in front at every crossing. Drawing the near halves over two faint
 * full strands gives the twist its depth with one pen.
 */

type Point = [number, number];

const round = (value: number) => Math.round(value * 10) / 10;

function toPath(points: Point[]) {
  return points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${round(x)} ${round(y)}`)
    .join("");
}

export type HelixShape = {
  /** Each strand in full, end to end. */
  strands: [string, string];
  /** The near half-turns, alternating between the strands, in order along x. */
  near: string[];
  /** Base pairs: [x, y1, y2], already inset from the strands. */
  rungs: [number, number, number][];
};

export function helix({
  x0,
  x1,
  cy,
  amp,
  period,
  rungsPerPeriod = 8,
  inset = 3,
  minRung = 6,
  sample = 2,
}: {
  x0: number;
  x1: number;
  cy: number;
  amp: number;
  period: number;
  rungsPerPeriod?: number;
  /** Gap between a rung's ends and the strands. */
  inset?: number;
  /** Rungs shorter than this, near the crossings, are left out. */
  minRung?: number;
  /** Distance between sampled points along x. */
  sample?: number;
}): HelixShape {
  const k = (2 * Math.PI) / period;
  const a = (x: number) => cy + amp * Math.sin(k * (x - x0));
  const b = (x: number) => cy - amp * Math.sin(k * (x - x0));

  const xs: number[] = [];
  for (let x = x0; x < x1; x += sample) xs.push(x);
  xs.push(x1);

  const strands: [string, string] = [
    toPath(xs.map((x) => [x, a(x)])),
    toPath(xs.map((x) => [x, b(x)])),
  ];

  // Near half-turns: from a peak, through a crossing, to the next peak.
  const near: string[] = [];
  const quarter = period / 4;
  for (let n = 0; x0 - quarter + n * (period / 2) < x1; n += 1) {
    const start = Math.max(x0, x0 - quarter + n * (period / 2));
    const end = Math.min(x1, start === x0 ? x0 + quarter : start + period / 2);
    if (end - start < sample) continue;
    const along = n % 2 === 0 ? a : b;
    const points: Point[] = [];
    for (let x = start; x < end; x += sample) points.push([x, along(x)]);
    points.push([end, along(end)]);
    near.push(toPath(points));
  }

  const rungs: [number, number, number][] = [];
  const spacing = period / rungsPerPeriod;
  for (let x = x0 + spacing / 2; x < x1; x += spacing) {
    const half = Math.abs(amp * Math.sin(k * (x - x0)));
    if (2 * (half - inset) < minRung) continue;
    rungs.push([round(x), round(cy - half + inset), round(cy + half - inset)]);
  }

  return { strands, near, rungs };
}
