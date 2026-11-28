import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Cryspar illustration language: "still water".
 *
 * Every drawing on the site is made from these parts, so that the graphics on
 * different pages read as one hand.
 *
 * Line
 * - One pen: a 1.5 stroke with round caps and joins, in `currentColor`. Draw
 *   at about one unit to one pixel (a 400-wide plate is shown 320 to 480px
 *   wide, a 48 mark at 48 to 64px), so the line weight matches everywhere.
 * - The default colour is tide. Secondary lines are the same stroke at lower
 *   opacity (0.55, then 0.3). Never a second line colour.
 *
 * Fill
 * - Drawings sit directly on the sky. No box, card, frame or background behind
 *   them, and no drop shadows or blurs.
 * - Fills are quiet washes only: `fill-white/70` (glass), `fill-haze`,
 *   `fill-sky/60`, and at most `fill-tide/10` for depth.
 * - Dawn (`fill-dawn`) is the only warm value. It means "the light": at most
 *   one dawn shape per drawing, and many drawings have none.
 *
 * Motifs, in order of preference
 * - The horizon line; the low sun on it; light on water as short level dashes;
 *   ripple rings; meridian arcs; the ice lattice against the scattered dots of
 *   a glass; the storage vessel; the double helix.
 *
 * Two sizes
 * - `Plate`: a scene, usually 400 x 300, shown large beside a heading.
 * - `Mark`: a 48 x 48 sign for a row in a list. A mark is a single idea drawn
 *   with a handful of strokes, not a miniature scene.
 *
 * What the drawings never show
 * - People, bodies, faces or hands; a person in a vessel; a real facility,
 *   building or device presented as Cryspar's; anything that pictures revival
 *   or waking. Diagrams show principles and agree with the text beside them.
 *
 * Accessibility
 * - A drawing that carries information takes a `label` and is announced as an
 *   image. A drawing that only accompanies text it repeats has no label and is
 *   hidden from assistive technology.
 *
 * Motion
 * Every drawing moves a little: it arrives, and then one or two parts of it
 * keep moving slowly. The motion says something about the subject (light
 * shimmers, cold settles, a line connects two things); it is never decoration
 * for its own sake. Use only these classes, defined in globals.css. All of
 * them already stop for reduced-motion settings and the site's pause control.
 *
 * - Arriving (plays once):
 *   `art-draw`  a line draws itself. The element MUST also have
 *               `pathLength={1}`.
 *   `art-fade`  a wash or filled shape fades in.
 *   `art-rise`  a small separate shape settles upward into place.
 *   Order the parts with `style={step(n)}` (n = 0, 1, 2...): structure first,
 *   detail next, the dawn shape last. Keep a drawing's whole arrival under
 *   about 2.5 seconds.
 *   A drawing visible when the page opens takes `play` (on Plate or Mark).
 *   A drawing further down the page is wrapped in `<Reveal>` (./Reveal),
 *   which plays it when it scrolls into view. Wrap a whole list of marks in
 *   one Reveal, not each mark.
 * - Staying (loops, slow and small):
 *   `art-breathe` opacity rises and falls (light, glints).
 *   `art-drift`   a few pixels left and right (clouds, vapour).
 *   `art-float`   a few pixels up and down (something suspended).
 *   `art-ripple`  a ring widens and fades (water, a signal).
 *   `art-flow`    dashes travel along a line; add `strokeDasharray="3 9"`
 *                 (movement from one place to another).
 *   `art-turn`    a very slow rotation (an orbit, a meridian).
 *   Tune with `style={loop({ dur, delay })}`. At most two looping ideas per
 *   plate and one per mark; nothing faster than 3 seconds; nothing that
 *   blinks, bounces or spins quickly.
 * - One animation per element. An element that both arrives and loops needs a
 *   wrapping `<g>`: the loop class on the group, the arrival class inside.
 *
 * Technical
 * - Server components, inline SVG, no images to download and no client code.
 * - Ids inside an SVG (clip paths, patterns, gradients) come from `useId()`,
 *   so a drawing can appear twice on a page.
 */

/** Position in a drawing's arrival: 0 first. */
export function step(index: number): CSSProperties {
  return { "--art-i": index } as CSSProperties;
}

/** Timing for a loop class, in seconds. */
export function loop({ dur, delay }: { dur?: number; delay?: number }): CSSProperties {
  return {
    // Its own variable: a loop's duration must not be inherited by arrivals nested inside it.
    ...(dur === undefined ? {} : { "--art-loop-dur": `${dur}s` }),
    ...(delay === undefined ? {} : { "--art-delay": `${delay}s` }),
  } as CSSProperties;
}

type ArtProps = {
  /** Says what the drawing shows. Omit when the text beside it already does. */
  label?: string;
  /** Play the arrival when the page opens. For drawings above the fold only. */
  play?: boolean;
  className?: string;
  children: ReactNode;
};

function Art({
  viewBox,
  label,
  play,
  className,
  children,
}: ArtProps & { viewBox: string }) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("art", className)}
      data-art={play ? "play" : undefined}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {children}
    </svg>
  );
}

/** A scene. The default canvas is 400 x 300; pass another viewBox when the subject needs it. */
export function Plate({
  viewBox = "0 0 400 300",
  className,
  ...props
}: ArtProps & { viewBox?: string }) {
  return <Art viewBox={viewBox} className={cn("block h-auto w-full text-tide", className)} {...props} />;
}

/** A sign for a list row, drawn on a 48 x 48 canvas. */
export function Mark({ className, ...props }: ArtProps) {
  return <Art viewBox="0 0 48 48" className={cn("size-12 flex-none text-tide", className)} {...props} />;
}

/* ───────────── Shared motifs ───────────── */

/**
 * The low sun: a dawn disc with a soft halo that breathes. Clip it to the sky
 * yourself when it should sit half below the horizon line.
 */
export function Sun({
  cx,
  cy,
  r,
  order = 0,
}: {
  cx: number;
  cy: number;
  r: number;
  /** Position in the drawing's arrival. */
  order?: number;
}) {
  return (
    <g stroke="none" className="art-fade" style={step(order)}>
      <circle
        cx={cx}
        cy={cy}
        r={r * 1.7}
        className="art-breathe fill-dawn/40"
        style={{ ...loop({ dur: 9 }), "--art-low": 0.55 } as CSSProperties}
      />
      <circle cx={cx} cy={cy} r={r} className="fill-dawn" />
    </g>
  );
}

/**
 * Light on still water: level dashes under a light source, short and close
 * near the horizon, longer and fainter toward the viewer. They shimmer.
 */
export function Glints({
  cx,
  top,
  rows = 6,
  spread = 1,
  order = 0,
}: {
  /** The x of the light the dashes sit under. */
  cx: number;
  /** The y of the first dash, just under the horizon. */
  top: number;
  rows?: number;
  /** Scales the width of the dashes. */
  spread?: number;
  /** Position of the first dash in the drawing's arrival. */
  order?: number;
}) {
  return (
    <g>
      {Array.from({ length: rows }, (_, row) => {
        const half = (9 + row * row * 2.6 + row * 5) * spread;
        const y = top + row * 9 + row * row * 1.6;
        const shift = (row % 2 === 0 ? 1 : -1) * row * 1.5 * spread;
        return (
          <g key={row} opacity={Math.max(0.25, 0.9 - row * 0.12)}>
            <g className="art-breathe" style={loop({ dur: 5 + (row % 3) * 1.5, delay: -row * 1.3 })}>
              <line
                x1={cx - half + shift}
                x2={cx + half + shift}
                y1={y}
                y2={y}
                pathLength={1}
                className="art-draw"
                style={step(order + row * 0.6)}
              />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** Ripple rings on a level surface: ellipses that widen from a point and fade. */
export function Ripples({
  cx,
  cy,
  rings = 3,
  size = 1,
}: {
  cx: number;
  cy: number;
  rings?: number;
  size?: number;
}) {
  const rx = (16 + (rings - 1) * 24) * size;
  const ry = (4.5 + (rings - 1) * 6.5) * size;
  return (
    <g>
      {Array.from({ length: rings }, (_, ring) => (
        <ellipse
          key={ring}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          className="art-ripple"
          style={
            { ...loop({ dur: 9, delay: -ring * (9 / rings) }), "--art-rest": 0.45 } as CSSProperties
          }
        />
      ))}
    </g>
  );
}
