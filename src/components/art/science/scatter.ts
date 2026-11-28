/* A small seeded generator, so a drawing is identical on every render. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type ScatterPoint = {
  x: number;
  y: number;
  /** 0 at the bottom of the disc, 1 at the top: the order in which dots settle. */
  rank: number;
};

/**
 * The dots of a glass: disorder without gaps or clumps. Points are thrown into
 * a disc one at a time and kept only when they land at least `gap` from every
 * point already there, until no more fit. Nothing lines up, no two dots touch
 * and no hole is left, which is how the molecules of a liquid sit.
 */
export function scatter({
  cx,
  cy,
  r,
  gap,
  seed,
}: {
  cx: number;
  cy: number;
  /** Dots are kept inside this radius. */
  r: number;
  /** The least distance between two dots, centre to centre. */
  gap: number;
  seed: number;
}): ScatterPoint[] {
  const random = seeded(seed);
  const points: ScatterPoint[] = [];
  let misses = 0;
  /* Stop once the disc is full: a long run of throws with nowhere left to land. */
  while (misses < 1500) {
    const x = cx + (random() * 2 - 1) * r;
    const y = cy + (random() * 2 - 1) * r;
    const fits =
      Math.hypot(x - cx, y - cy) < r &&
      points.every((point) => Math.hypot(point.x - x, point.y - y) >= gap);
    if (!fits) {
      misses += 1;
      continue;
    }
    misses = 0;
    points.push({
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      rank: Math.min(1, Math.max(0, (cy + r - y) / (2 * r))),
    });
  }
  return points;
}
