/**
 * Geometry for the pace drawing: one baseline carrying a true linear scale of
 * years. The drawing and the labels laid over it both place things through
 * these helpers, so the two always agree.
 */

export const PACE = {
  /** The canvas. */
  width: 960,
  height: 144,
  /** The baseline the years sit on. */
  base: 96,
  /** Where the first and the last year of the scale sit. */
  left: 40,
  right: 800,
  /** Where the line leaves the canvas: it runs on past the last year. */
  end: 958,
  /** How far an arc over a span rises above the baseline. */
  rise: 54,
} as const;

export type PaceScale = { first: number; last: number };

const round = (value: number) => Math.round(value * 10) / 10;

/** The x of a year on the scale. Years are spaced evenly, as time is. */
export function paceX(year: number, { first, last }: PaceScale): number {
  if (last <= first) return PACE.left;
  return round(PACE.left + ((year - first) / (last - first)) * (PACE.right - PACE.left));
}

/** A point of the canvas as percentages of the drawing's box, for HTML laid over it. */
export function pacePoint(x: number, y: number): { left: string; top: string } {
  return {
    left: `${round((x / PACE.width) * 100)}%`,
    top: `${round((y / PACE.height) * 100)}%`,
  };
}

/** An arc over the baseline from x0 to x1: part of one circle through both ends. */
export function paceArc(x0: number, x1: number): string {
  const chord = x1 - x0;
  const radius = round((chord * chord) / (8 * PACE.rise) + PACE.rise / 2);
  return `M${x0} ${PACE.base}A${radius} ${radius} 0 0 1 ${x1} ${PACE.base}`;
}
