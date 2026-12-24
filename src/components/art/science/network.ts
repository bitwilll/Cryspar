/*
 * Two sheets of water, seen from above: every molecule joined to three
 * neighbours. In ice the rings are all sixes and lie in rows. In a glass the
 * joints are the same, but rings of five, six and seven fall as they may
 * (after the way W. H. Zachariasen first drew one). Both are worked out here,
 * the same on every build: the walls between evenly packed points are such a
 * sheet, and moving the points off their rows is all it takes to turn one
 * into the other.
 */

type Point = readonly [number, number];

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

/** The cell around one point: a wide square cut back at half-way to each neighbour. */
function cell(at: Point, others: ReadonlyArray<Point>, reach: number): { corners: Point[]; walls: number[] } {
  let corners: Point[] = [
    [at[0] - reach, at[1] - reach],
    [at[0] + reach, at[1] - reach],
    [at[0] + reach, at[1] + reach],
    [at[0] - reach, at[1] + reach],
  ];
  let walls = [-1, -1, -1, -1];
  others.forEach((other, index) => {
    const dx = other[0] - at[0];
    const dy = other[1] - at[1];
    const far = dx * dx + dy * dy;
    if (far === 0 || far > 4 * reach * reach) return;
    const side = ([x, y]: Point) => (x - at[0]) * dx + (y - at[1]) * dy - far / 2;
    const nextCorners: Point[] = [];
    const nextWalls: number[] = [];
    corners.forEach((corner, i) => {
      const next = corners[(i + 1) % corners.length];
      const a = side(corner);
      const b = side(next);
      const cross = (): Point => {
        const t = a / (a - b);
        return [corner[0] + (next[0] - corner[0]) * t, corner[1] + (next[1] - corner[1]) * t];
      };
      if (a <= 0) {
        nextCorners.push(corner);
        nextWalls.push(walls[i]);
        if (b > 0) {
          nextCorners.push(cross());
          nextWalls.push(index);
        }
      } else if (b <= 0) {
        nextCorners.push(cross());
        nextWalls.push(walls[i]);
      }
    });
    corners = nextCorners;
    walls = nextWalls;
  });
  return { corners, walls };
}

export type Network = {
  /** The joints between molecules, split by how far they lie from the middle: 0 first. */
  bonds: string[];
  /** The molecules, each a dot drawn as a round-ended point, split the same way. */
  molecules: string[];
};

/**
 * One sheet, `width` by `height`, with rings about `size` across. disorder: 0
 * keeps every ring in its row, 1 loses the rows altogether.
 */
export function network({
  width,
  height,
  size,
  disorder,
  seed = 1,
  steps = 8,
}: {
  width: number;
  height: number;
  size: number;
  disorder: number;
  seed?: number;
  steps?: number;
}): Network {
  const random = seeded(seed);
  const rise = (size * Math.sqrt(3)) / 2;
  let points: Point[] = [];
  for (let row = -2; row * rise < height + 2 * size; row += 1) {
    for (let column = -2; column * size < width + 2 * size; column += 1) {
      const angle = random() * Math.PI * 2;
      const by = disorder * size * (0.35 + 0.75 * random());
      points.push([
        (column + (row % 2 === 0 ? 0 : 0.5)) * size + Math.cos(angle) * by,
        row * rise + Math.sin(angle) * by,
      ]);
    }
  }

  // Let neighbours make room for each other, so no ring is a sliver.
  const near = (at: Point, all: ReadonlyArray<Point>) =>
    all.filter((other) => Math.hypot(other[0] - at[0], other[1] - at[1]) < size * 3.2);
  for (let pass = 0; pass < (disorder > 0 ? 3 : 0); pass += 1) {
    points = points.map((at) => {
      const { corners } = cell(at, near(at, points), size * 1.6);
      const middle = corners.reduce(([x, y], corner) => [x + corner[0] / corners.length, y + corner[1] / corners.length], [0, 0]);
      return [at[0] + (middle[0] - at[0]) * 0.8, at[1] + (middle[1] - at[1]) * 0.8];
    });
  }

  // The sheet: every corner once, every wall once.
  const places: [number, number][] = [];
  const known = new Map<string, number>();
  const joints: [number, number][] = [];
  const place = ([x, y]: Point) => {
    for (const dx of [0, -1, 1]) {
      for (const dy of [0, -1, 1]) {
        const found = known.get(`${Math.round(x) + dx},${Math.round(y) + dy}`);
        if (found !== undefined && Math.hypot(places[found][0] - x, places[found][1] - y) < 0.6) return found;
      }
    }
    known.set(`${Math.round(x)},${Math.round(y)}`, places.length);
    return places.push([x, y]) - 1;
  };
  const margin = 1.6 * size;
  points.forEach((at, own) => {
    if (at[0] < -margin || at[0] > width + margin || at[1] < -margin || at[1] > height + margin) return;
    const { corners, walls } = cell(at, points, size * 1.6);
    corners.forEach((corner, i) => {
      if (walls[i] > own) joints.push([place(corner), place(corners[(i + 1) % corners.length])]);
    });
  });

  // Bonds of one length, held apart at the same angle, as far as the rings allow.
  if (disorder > 0) {
    const length = size / Math.sqrt(3);
    const beside: number[][] = places.map(() => []);
    joints.forEach(([a, b]) => {
      beside[a].push(b);
      beside[b].push(a);
    });
    const spans = joints.map(([a, b]) => [a, b, length] as const);
    beside.forEach((list) =>
      list.forEach((a, i) => list.slice(i + 1).forEach((b) => spans.push([a, b, length * Math.sqrt(3)] as const))),
    );
    for (let pass = 0; pass < 160; pass += 1) {
      for (const [a, b, rest] of spans) {
        const dx = places[b][0] - places[a][0];
        const dy = places[b][1] - places[a][1];
        const now = Math.hypot(dx, dy) || 0.01;
        const pull = ((now - rest) / now) * (rest === length ? 0.22 : 0.07);
        places[a][0] += dx * pull;
        places[a][1] += dy * pull;
        places[b][0] -= dx * pull;
        places[b][1] -= dy * pull;
      }
    }
  }

  const bonds = Array.from({ length: steps }, () => "");
  const molecules = Array.from({ length: steps }, () => "");
  const seen = ([x, y]: Point) => x > -size / 2 && x < width + size / 2 && y > -size / 2 && y < height + size / 2;
  const ring = ([x, y]: Point) =>
    Math.min(steps - 1, Math.floor((Math.hypot(x - width / 2, (y - height / 2) * 1.2) / (width * 0.56)) * steps));
  const say = ([x, y]: Point) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
  joints.forEach(([a, b]) => {
    if (!seen(places[a]) && !seen(places[b])) return;
    const middle: Point = [(places[a][0] + places[b][0]) / 2, (places[a][1] + places[b][1]) / 2];
    bonds[ring(middle)] += `M${say(places[a])}L${say(places[b])}`;
  });
  places.forEach((at) => {
    if (seen(at)) molecules[ring(at)] += `M${say(at)}h0`;
  });
  return { bonds, molecules };
}
