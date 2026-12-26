/**
 * One round in the life of the cell on /science/spudcell, as a function of
 * time: it feeds, grows, copies its DNA and divides, and the one that stays is
 * where it began. Nothing here draws; glass.ts does. Lengths are radii of the
 * cell at rest, x to the right, y up, z toward the viewer.
 *
 * What is true in it: every bubble of food adds the same share, the cell
 * divides at twice its volume, the two halves hold what it held, and each of
 * the seven rings is copied once. The rest is drawn to be understood: real food
 * comes in far smaller bubbles, and many more of them.
 */

/** Where each step begins on the round, 0 to 1, and the moment that shows it best. */
export const STEPS = [
  { from: 0, shows: 0.108 },
  { from: 0.26, shows: 0.397 },
  { from: 0.46, shows: 0.588 },
  { from: 0.68, shows: 0.836 },
] as const;

/** The step a moment of the round belongs to. */
export function stepAt(u: number): number {
  return Math.max(0, STEPS.findLastIndex(({ from }) => u >= from));
}

/** `seen` is how much of a thing is there, 0 to 1. */
export type Ball = { x: number; y: number; r: number; seen: number };

export type Moment = {
  /** The one that stays, and the one that leaves. Until the cell divides, both are in one place. */
  bodies: [Ball, Ball];
  /** How softly the two are joined. */
  soft: number;
  food: Array<Ball & { soft: number }>;
  /** `face` is the way a ring lies. `written` is how much of it there is yet, `light` how lately it was copied. */
  rings: Array<Ball & { z: number; face: [number, number, number]; written: number; light: number }>;
  /** Small things adrift inside: enzymes, ribosomes. */
  specks: Array<Ball & { z: number }>;
  /** The shiver after a bubble has melted in. */
  stir: number;
};

export const MOST = { food: 6, rings: 14, specks: 36 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const smooth = (from: number, to: number, value: number) => {
  const at = clamp((value - from) / (to - from), 0, 1);
  return at * at * (3 - 2 * at);
};
/** The way around to it, whichever is shorter: −0.5 to 0.5 of a round. */
const around = (by: number) => by - Math.floor(by + 0.5);

/** When each bubble touches, from which side it comes (radians), and how large it is. */
const FOOD = [
  { at: 0.045, side: 2.75, r: 0.27 },
  { at: 0.09, side: 0.45, r: 0.23 },
  { at: 0.135, side: -2.2, r: 0.31 },
  { at: 0.18, side: 1.75, r: 0.25 },
  { at: 0.225, side: -0.75, r: 0.29 },
  { at: 0.275, side: 3.35, r: 0.24 },
  { at: 0.32, side: 1, r: 0.3 },
  { at: 0.365, side: -1.55, r: 0.25 },
  { at: 0.41, side: 2.3, r: 0.28 },
];
const COMING = 0.19;
const MELTING = 0.065;

/** Where the seven rings lie, how large they are and how they are turned. */
const RINGS = [
  { x: -0.02, y: 0.02, z: 0.1, r: 0.21, turn: [0.32, 0.42] },
  { x: -0.36, y: 0.23, z: -0.05, r: 0.17, turn: [-0.62, 0.3] },
  { x: 0.27, y: 0.36, z: 0, r: 0.185, turn: [0.55, -0.42] },
  { x: 0.42, y: -0.1, z: 0.1, r: 0.155, turn: [0.2, 0.78] },
  { x: 0.12, y: -0.42, z: -0.08, r: 0.175, turn: [-0.72, -0.25] },
  { x: -0.34, y: -0.26, z: 0.08, r: 0.165, turn: [0.7, 0.2] },
  { x: -0.05, y: 0.5, z: -0.15, r: 0.14, turn: [-0.25, -0.66] },
];

/** Specks scattered through a cell, the same on every visit. The first half are its own, the others come with the food. */
const OWN = 14;
const SPECKS = (() => {
  let state = 5;
  const random = () => {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x297a2d39;
    state ^= state >>> 12;
    return (state >>> 0) / 4294967296;
  };
  return Array.from({ length: OWN * 2 }, () => {
    const turn = random() * 2 * Math.PI;
    const z = random() * 2 - 1;
    const far = 0.3 + 0.5 * Math.cbrt(random());
    const flat = Math.sqrt(1 - z * z) * far;
    return {
      x: Math.cos(turn) * flat,
      y: Math.sin(turn) * flat,
      z: z * far,
      r: 0.016 + 0.022 * random(),
      pace: 0.2 + 0.3 * random(),
      start: random() * 2 * Math.PI,
    };
  });
})();

/** The line along which the two halves part. */
const LEAN = (12 * Math.PI) / 180;
const APART = { x: Math.cos(LEAN), y: Math.sin(LEAN) };

/** The radius of two balls this far apart that together hold twice the cell at rest. */
function radiusAt(distance: number): number {
  let low = 0.9;
  let high = 1.3;
  for (let i = 0; i < 18; i++) {
    const r = (low + high) / 2;
    const shared = distance >= r * 2 ? 0 : ((4 * r + distance) * (2 * r - distance) ** 2) / 16;
    if (2 * r ** 3 - shared < 2) low = r;
    else high = r;
  }
  return (low + high) / 2;
}

/** How far it has come with dividing, 0 to 1. */
const dividing = (u: number) => clamp((u - STEPS[3].from) / (1 - STEPS[3].from), 0, 1);

/**
 * Half of what has to be in the picture, across and up. Steady while it feeds,
 * so that it can be seen to grow; wider only to hold both halves.
 */
export function roomAt(u: number): { x: number; y: number } {
  const v = dividing(u);
  return { x: mix(1.75, 2.35, smooth(0, 0.45, v) * (1 - smooth(0.7, 1, v))), y: 1.5 };
}

/**
 * `u` is the place on the round, 0 to 1; `clock` is in seconds, for what never
 * quite comes to rest. `left` is how far there is room to the left: food from
 * beyond it fades in as it passes, or the edge would be seen to cut it.
 */
export function momentAt(u: number, clock: number, left = 9): Moment {
  const v = dividing(u);

  // Apart slowly at first, quickest in the middle, and lingering while the last thread thins.
  const distance = v > 0 ? 2.06 * smooth(0, 0.56, v) + 0.4 * smooth(0.4, 0.72, v) + 0.24 * smooth(0.6, 0.9, v) : 0;
  const soft = 0.5 * smooth(0, 1.2, distance);
  const grown = Math.cbrt(1 + FOOD.reduce((sum, { at }) => sum + smooth(at, at + 0.075, u) / FOOD.length, 0));
  // A soft join adds a little of its own, which is taken off again.
  const r = v > 0 ? radiusAt(distance) - (soft / 4) * (1 - smooth(0.4, 1.8, distance)) : grown;

  // Once they are two, one of them drifts off and is gone, and the picture stays with the other.
  const follow = smooth(0.68, 1, v);
  const leaving = smooth(0.58, 1, v);
  const half = distance / 2;
  const seen = 1 - smooth(0.62, 0.82, v);
  const stays: Ball = { x: APART.x * half * (1 - follow), y: APART.y * half * (1 - follow), r, seen: 1 };
  const leaves: Ball = {
    x: -APART.x * (half * (1 + follow) + leaving * 0.4),
    y: -APART.y * (half * (1 + follow) + leaving * 2.4),
    r,
    seen,
  };

  // Its food comes in on a curve, touches, and melts in. The next round's is on its way before this one ends.
  const food: Moment["food"] = [];
  const brought: Moment["specks"] = [];
  FOOD.forEach(({ at, side, r: size }, index) => {
    const since = around(u - at);
    if (since <= -COMING || since >= MELTING) return;
    const away = clamp(-since / COMING, 0, 1);
    const melted = smooth(0, MELTING, since);
    const angle = side + 0.5 * away ** 1.4;
    const far = since < 0 ? r + size * 0.86 + 2.1 * away ** 1.5 : mix(r + size * 0.86, r - size * 1.5, melted);
    const [x, y] = [stays.x + Math.cos(angle) * far, stays.y + Math.sin(angle) * far];
    // None shows before the one that leaves, or left, is well out of its way.
    const clear = v > 0 ? Math.hypot(x - leaves.x, y - leaves.y) - r - size : Infinity;
    const ball = {
      x,
      y,
      r: size * (1 - 0.4 * melted),
      seen: smooth(1, 0.72, away) * smooth(0.15, 0.6, clear) * smooth(-left - size, -left + size, x),
      soft: mix(0.1, 0.24, smooth(-0.01, 0.03, since)),
    };
    if (ball.seen === 0) return;
    food.push(ball);
    if (since >= 0) return;
    SPECKS.slice(OWN).forEach((speck, i) => {
      if (i % FOOD.length !== index) return;
      brought.push({
        x: ball.x + speck.x * size * 0.62,
        y: ball.y + speck.y * size * 0.62,
        z: speck.z * size * 0.62,
        r: speck.r,
        seen: ball.seen,
      });
    });
  });

  const rings: Moment["rings"] = [];
  RINGS.forEach((ring, i) => {
    const begins = STEPS[2].from + 0.008 + i * 0.011;
    const written = smooth(begins, begins + 0.115, u);
    const parted = smooth(begins, STEPS[3].from, u);
    const settled = smooth(0.04, 0.55, v);
    const roomier = mix(1, 1.13, smooth(0.05, 0.45, u));
    const [tilt, roll] = [
      ring.turn[0] + 0.16 * Math.sin(clock * 0.23 + i),
      ring.turn[1] + 0.16 * Math.cos(clock * 0.19 + i * 1.3),
    ];
    const face: [number, number, number] = [
      Math.sin(roll),
      Math.sin(tilt) * Math.cos(roll),
      Math.cos(tilt) * Math.cos(roll),
    ];
    for (const copy of written > 0 ? [0, 1] : [0]) {
      // Of each pair, one goes with either half.
      const goesWith = (i + copy) % 2 === 0 ? stays : leaves;
      const side = goesWith === stays ? 1 : -1;
      const together = {
        x: ring.x * roomier + APART.x * side * 0.17 * parted,
        y: ring.y * roomier + APART.y * side * 0.17 * parted + (copy ? 0.04 : -0.04) * parted,
      };
      rings.push({
        x: mix(together.x, goesWith.x + ring.x, settled) + 0.03 * Math.sin(clock * 0.31 + i * 1.7),
        y: mix(together.y, goesWith.y + ring.y, settled) + 0.03 * Math.cos(clock * 0.27 + i * 2.3),
        z: ring.z + (copy ? 0.05 * (1 - settled) : 0),
        r: ring.r * (copy ? 1 + 0.05 * (1 - parted) : 1),
        face,
        written: copy ? written : 1,
        light: copy ? written * (1 - smooth(begins + 0.13, begins + 0.22, u)) : 0,
        seen: goesWith.seen,
      });
    }
  });

  const specks = SPECKS.flatMap((speck, i): Moment["specks"] => {
    const own = i < OWN;
    const body = own ? stays : leaves;
    const drift = {
      x: speck.x + 0.05 * Math.sin(clock * speck.pace + speck.start),
      y: speck.y + 0.05 * Math.cos(clock * speck.pace * 0.9 + speck.start * 2),
    };
    const place = { x: body.x + drift.x * r, y: body.y + drift.y * r, z: speck.z * r, r: speck.r };
    if (own) return [{ ...place, seen: 1 }];

    // It came with a bubble of food, and from there it finds its place.
    const { at, side, r: size } = FOOD[(i - OWN) % FOOD.length];
    if (u < at || seen === 0) return [];
    const home = smooth(at, at + 0.14, u);
    const edge = grown + size * 0.86;
    return [
      {
        x: mix(Math.cos(side) * edge + speck.x * size * 0.62, place.x, home),
        y: mix(Math.sin(side) * edge + speck.y * size * 0.62, place.y, home),
        z: mix(speck.z * size * 0.62, place.z, home),
        r: speck.r,
        seen,
      },
    ];
  });

  const stir = FOOD.reduce((sum, { at }) => {
    const since = u - at;
    if (since <= 0 || since >= 0.12) return sum;
    return sum + Math.sin((Math.min(1, since / 0.02) * Math.PI) / 2) * (1 - since / 0.12) ** 2;
  }, 0);

  return {
    bodies: [stays, leaves],
    soft,
    food,
    rings,
    specks: [...specks, ...brought],
    stir,
  };
}
