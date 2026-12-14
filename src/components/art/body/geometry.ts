/**
 * Geometry for the body drawings: one figure, drawn once here and placed at
 * any size by `place`, so that every drawing in the series shows the same
 * body. Coordinates are in figure units: the figure stands 240 units tall,
 * centred on x = 0, the crown at y = 2 and the soles at y = 239.
 *
 * Shapes are scaled by rewriting their coordinates, never with an SVG
 * transform, so the pen stays 1.5 wide at every size.
 */

export type Point = readonly [x: number, y: number];

/** A path in figure units: a move, then lines and cubic curves. */
export type Command =
  | readonly ["M", number, number]
  | readonly ["L", number, number]
  | readonly ["C", number, number, number, number, number, number];

/** Where a figure stands in a drawing, and its size: 1 is 240 units tall. */
export type Placement = { cx: number; top: number; scale: number };

const round = (value: number) => Math.round(value * 10) / 10;

/** A point in figure units, placed in the drawing. */
export function at({ cx, top, scale }: Placement, [x, y]: Point): Point {
  return [round(cx + x * scale), round(top + y * scale)];
}

/** A path in figure units, placed in the drawing. */
export function place(placement: Placement, commands: readonly Command[]): string {
  return commands
    .map((command) => {
      const [kind, ...values] = command;
      const placed: number[] = [];
      for (let index = 0; index < values.length; index += 2) {
        placed.push(...at(placement, [values[index], values[index + 1]]));
      }
      return `${kind}${placed.join(" ")}`;
    })
    .join("");
}

const mirror = ([x, y]: Point): Point => [-x, y];

/** A cubic segment: two control points and its end. */
type Segment = readonly [Point, Point, Point];

/** The figure's right-hand side, from the neck down and around to the inside of the leg. */
const NECK: Point = [6, 31];
const RIGHT: readonly Segment[] = [
  // Neck into the slope of the shoulder.
  [[6, 39], [14, 42], [25, 45]],
  // Round the shoulder.
  [[32, 47], [36, 52], [37, 61]],
  // The outside of the arm, a little away from the body.
  [[38.5, 82], [40.5, 104], [41.5, 124]],
  // The hand, rounded.
  [[42, 134], [32.5, 136], [32, 127]],
  // The inside of the arm, up to the armpit.
  [[31, 106], [29.5, 84], [27.5, 66]],
  // Into the side of the chest.
  [[27, 63], [24.5, 63], [24, 68]],
  // Down to the waist.
  [[23.5, 84], [21, 98], [21.5, 108]],
  // Out to the hip.
  [[22, 118], [25, 124], [25, 134]],
  // The outside of the leg, to the ankle.
  [[25, 170], [19, 200], [16.5, 226]],
  // The foot, rounded.
  [[16, 237], [5, 240], [5.5, 228]],
  // The inside of the leg, up to where the legs meet.
  [[5, 200], [4, 166], [2, 143]],
  [[1.5, 140], [0.8, 138.5], [0, 138.5]],
];

function outlineCommands(): Command[] {
  const commands: Command[] = [["M", ...NECK]];
  for (const [c1, c2, end] of RIGHT) commands.push(["C", ...c1, ...c2, ...end]);
  // The left side, the mirror of the right, drawn back up to the neck.
  const ends = [NECK, ...RIGHT.map(([, , end]) => end)];
  for (let index = RIGHT.length - 1; index >= 0; index -= 1) {
    const [c1, c2] = RIGHT[index];
    commands.push(["C", ...mirror(c2), ...mirror(c1), ...mirror(ends[index])]);
  }
  return commands;
}

/** The body's outline, open at the neck where the head sits on it. */
export const OUTLINE: readonly Command[] = outlineCommands();

/** The head: a plain circle, no face. */
export const HEAD = { cx: 0, cy: 16, r: 15 } as const;

/** Where the circulation is centred: the chest, a little left of the middle line. */
export const HEART: Point = [-2, 76];

/**
 * The circulation as one branching line: from the chest to the head, out
 * along each arm and down each leg. Each path is followed from the chest to
 * its tip, so the solution travels outward along every branch.
 */
const RIGHT_ARM: Command[] = [
  ["M", -2, 76],
  ["C", -2, 62, 8, 53, 21, 52],
  ["C", 28, 51.5, 32, 56, 32.5, 66],
  ["L", 36.5, 118],
];
const RIGHT_LEG: Command[] = [
  ["M", -2, 76],
  ["C", -2, 92, 0, 104, 0, 112],
  ["C", 0, 122, 12, 124, 13, 138],
  ["L", 11, 222],
];
const HEAD_BRANCH: Command[] = [
  ["M", -2, 76],
  ["C", -2, 60, 0, 48, 0, 36],
  ["C", 0, 28, 0, 24, 0, 16],
];
const flip = (commands: Command[]): Command[] =>
  commands.map((command) => {
    const [kind, ...values] = command;
    // Every branch starts at the chest, which is not mirrored.
    if (kind === "M") return command;
    const flipped = values.map((value, index) => (index % 2 === 0 ? -value : value));
    return [kind, ...flipped] as unknown as Command;
  });

export const VESSELS: readonly (readonly Command[])[] = [
  HEAD_BRANCH,
  RIGHT_ARM,
  flip(RIGHT_ARM),
  RIGHT_LEG,
  flip(RIGHT_LEG),
];

/**
 * The scattered dots of a glass, inside the outline: no order, no lattice.
 * Placed by hand so they sit well clear of the line at every size, and kept
 * out of the head, where a few dots would read as a face.
 */
export const GLASS: readonly Point[] = [
  [12, 56], [-14, 60], [3, 66], [-8, 78], [15, 82], [-17, 92], [6, 94],
  [-4, 106], [14, 112], [-12, 120], [35, 92], [-35, 104],
  [10, 150], [-11, 158], [13, 182], [-12, 194], [9, 212], [-10, 216],
];

/**
 * The dewar for the last stage, in figure units for a figure placed at 0.92
 * of its size: two walls with the vacuum between them, a lid, and the liquid
 * nitrogen kept up to its level above the head.
 */
export const DEWAR = {
  outer: [
    ["M", -70, -30],
    ["L", -70, 240],
    ["C", -70, 248, -64, 254, -56, 254],
    ["L", 56, 254],
    ["C", 64, 254, 70, 248, 70, 240],
    ["L", 70, -30],
  ],
  inner: [
    ["M", -60, -30],
    ["L", -60, 234],
    ["C", -60, 240, -56, 244, -50, 244],
    ["L", 50, 244],
    ["C", 56, 244, 60, 240, 60, 234],
    ["L", 60, -30],
  ],
  lid: [
    ["M", -76, -30],
    ["L", 76, -30],
    ["M", -52, -30],
    ["L", -52, -37],
    ["L", 52, -37],
    ["L", 52, -30],
  ],
  liquid: [
    ["M", -60, -14],
    ["L", -60, 234],
    ["C", -60, 240, -56, 244, -50, 244],
    ["L", 50, 244],
    ["C", 56, 244, 60, 240, 60, 234],
    ["L", 60, -14],
  ],
  level: [
    ["M", -60, -14],
    ["L", 60, -14],
  ],
} satisfies Record<string, Command[]>;

/** Cold water either side of the figure: level lines, [y, from, to, opacity] on the right; the left mirrors them. */
export const COLD_WATER: readonly (readonly [number, number, number, number])[] = [
  [152, 50, 70, 0.55],
  [172, 46, 78, 0.3],
  [192, 44, 66, 0.55],
  [212, 42, 76, 0.3],
  [232, 40, 64, 0.55],
];
