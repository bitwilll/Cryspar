import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Cryspar illustration language: "first light".
 *
 * Every drawing on the site is made from these parts, so that the graphics on
 * different pages read as one hand. The drawings make the same argument as
 * the words: there are true reasons for hope, and the light is arriving.
 * Nothing is promised, and nothing is pictured as already achieved.
 *
 * Line
 * - One pen: a 1.5 stroke with round caps and joins, in `currentColor`. Draw
 *   at about one unit to one pixel (a 400-wide plate is shown 320 to 480px
 *   wide, a 48 mark at 48 to 64px), so the line weight matches everywhere.
 * - The default colour is tide. Secondary lines are the same stroke at lower
 *   opacity: 0.55, then 0.3 for the faint and the far. The horizon alone sits
 *   at 0.7, drawn by `Horizon`. Never a second line colour.
 *
 * Fill
 * - Drawings sit directly on the sky. No box, card, frame or background behind
 *   them, and no drop shadows or blurs.
 * - Fills are quiet washes only: `fill-white/70` (glass, paper), `fill-haze`,
 *   `fill-sky/60`, and at most `fill-tide/10` for depth. Small solid dots (a
 *   seal, a dated point) are `fill-tide`.
 *
 * Dawn, the sign of hope
 * - Dawn (`fill-dawn`) is the only warm value in a drawing, and it means
 *   possibility: light arriving. Most drawings in hopeful sections carry one
 *   focal dawn shape, a sun or a dawn point at the end of a line, drawn with
 *   `Sun`. Never more than one.
 * - `Sun` lays its halo on a still white wash, so the dawn reads warm on the
 *   blue sky as well as on white. The wash hides what lies under the halo:
 *   draw the sun first when a line that crosses its halo, such as the
 *   horizon, should stay whole.
 * - Dawn is light arriving, never an outcome. It never pictures revival,
 *   return, waking or anything achieved.
 * - Warm toward the end. A visit is one morning: the sun sits on the horizon
 *   in the hero, clears it at the vision, and is warmest in the closing scene.
 * - Procedure diagrams and data graphics (ice and glass, the stages, the
 *   cooling profile, timelines, the ladder) stay cool and exact, with no dawn:
 *   there, accuracy is the reassurance.
 *
 * Lines extend; they never run out
 * - What is not yet done is a line still being drawn: it carries on past its
 *   last solid point in travelling dashes (`Onward`), toward open sky, a far
 *   post or a dawn point. Never a line that fades, frays or gives out.
 * - Work in progress is drawn as progress (a ring reaching further, a path
 *   approaching), never as damage, loss or absence, and never as the
 *   achievement itself.
 * - Motion goes forward: toward the horizon and the light, left to right.
 *
 * Motifs, in order of preference
 * - The horizon; the sun at first light, rising; light on water as short
 *   level dashes; birds in flight toward the light; marker posts set a little
 *   further out each time; lines carried onward; ripple rings; meridian arcs;
 *   the ice lattice against the scattered dots of a glass; the storage vessel;
 *   the double helix.
 * - Metaphors of hope are welcome: dawn, birds in flight, a seed kept cold, a
 *   lit window, a letter carried on water, a young tree, stars giving way to
 *   morning, a path past the horizon, a tideline moving up a shore, lines
 *   extended rather than running out.
 *
 * Two sizes
 * - `Plate`: a scene, usually 400 x 300, shown large beside a heading. Wide
 *   scenes and charts use a wider canvas (600 or 640), shown near its width.
 * - `Mark`: a 48 x 48 sign for a row in a list. A mark is a single idea drawn
 *   with a handful of strokes, not a miniature scene.
 *
 * What the drawings never show
 * - Recognisable people, faces or hands; a real facility, building or device
 *   presented as Cryspar's. Never picture anyone waking, and nothing that
 *   pictures revival or return.
 * - The one exception to "no bodies" is the shared figure in `art/body/`: a
 *   plain, faceless outline used only to explain the procedure and where
 *   gene editing works. Reuse that figure; never draw another.
 * - Nothing drains, cracks, empties, decays or counts down.
 * - Diagrams show principles and agree with the text beside them.
 *
 * Honest data graphics
 * - Timelines use a true, linear year scale (`yearScale`). Tracks drawn
 *   together share one, and they never converge on a sun.
 * - A preprint is visibly marked: an open ring, and the word in the text.
 * - A frontier is open sky, never drawn as reached.
 *
 * Accessibility
 * - A drawing that carries information takes a `label` and is announced as an
 *   image. A drawing that only accompanies text it repeats has no label and is
 *   hidden from assistive technology.
 *
 * Motion
 * Every drawing moves a little: it arrives, and then one or two parts of it
 * keep moving slowly. The motion says something about the subject (light
 * shimmers, cold settles, a line carries on toward the light); it is never
 * decoration for its own sake. Use only these classes, defined in globals.css.
 * All of them stop for reduced-motion settings and the site's pause control,
 * and the drawing then shows its end state.
 *
 * - Arriving (plays once):
 *   `art-draw`  a line draws itself. The element MUST also have
 *               `pathLength={1}`.
 *   `art-fade`  a wash or filled shape fades in.
 *   `art-rise`  a separate shape settles upward into place. `--art-rise` sets
 *               the distance (6px by default); `Sun` with `rise` uses it.
 *   `art-wane`  a shape gives way to the light: it starts at `--art-from` (1
 *               by default) and settles at its own opacity (`Stars`).
 *   Order the parts with `style={step(n)}` (n = 0, 1, 2...), or
 *   `step(n, seconds)` to give a part its own length: structure first, detail
 *   next, the dawn shape last. Keep a drawing's whole arrival under about 2.5
 *   seconds.
 *   A drawing visible when the page opens takes `play` (on Plate or Mark).
 *   A drawing further down the page is wrapped in `<Reveal>` (./Reveal),
 *   which plays it when it scrolls into view. Wrap a whole list of marks in
 *   one Reveal, not each mark.
 * - Staying (loops, slow and small):
 *   `art-breathe` opacity rises and falls (light, glints).
 *   `art-drift`   a few pixels left and right (clouds, a thing on the water).
 *   `art-float`   a few pixels up and down (something suspended or afloat).
 *   `art-ripple`  a ring widens and fades (water, a signal).
 *   `art-flow`    dashes travel along a line; add `strokeDasharray="3 9"`
 *                 (a line still being drawn: use `Onward`).
 *   `art-turn`    a very slow rotation (an orbit, a meridian).
 *   `art-glide`   a flock crossing a little of the sky and coming back, and
 *   `art-flap`    each far bird's slow wingbeat (use `Birds`).
 *   Tune with `style={loop({ dur, delay })}`. At most two looping ideas per
 *   plate and one per mark. One idea may use several classes on related
 *   parts: the light (a halo breathing, glints shimmering), a flock (gliding,
 *   wingbeats), a letter carried on water (drifting, floating). Nothing
 *   faster than 3 seconds, except a far bird's wingbeat; nothing that blinks,
 *   bounces or spins quickly.
 * - One animation per element. An element that both arrives and loops needs a
 *   wrapping `<g>`: the loop class on the group, the arrival class inside.
 *
 * Technical
 * - Server components, inline SVG, no images to download and no client code.
 * - Ids inside an SVG (clip paths, patterns, gradients) come from `useId()`,
 *   so a drawing can appear twice on a page.
 * - A sun on or below the horizon is clipped to the sky by a `clipPath` on a
 *   group around it, never on the `Sun` itself, which moves as it rises.
 */

const round = (value: number, places = 1) => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

/** Position in a drawing's arrival: 0 first. `seconds` gives this part its own length. */
export function step(index: number, seconds?: number): CSSProperties {
  return {
    "--art-i": index,
    ...(seconds === undefined ? {} : { "--art-dur": `${seconds}s` }),
  } as CSSProperties;
}

/** Timing for a loop class, in seconds. */
export function loop({ dur, delay }: { dur?: number; delay?: number }): CSSProperties {
  return {
    // Its own variable: a loop's duration must not be inherited by arrivals nested inside it.
    ...(dur === undefined ? {} : { "--art-loop-dur": `${dur}s` }),
    ...(delay === undefined ? {} : { "--art-delay": `${delay}s` }),
  } as CSSProperties;
}

/** A true linear year scale for dated marks: returns x(year). Tracks drawn together share one. */
export function yearScale({
  from,
  to,
  x0,
  x1,
}: {
  /** The first year on the scale, drawn at x0. */
  from: number;
  /** The last year on the scale, drawn at x1. */
  to: number;
  x0: number;
  x1: number;
}): (year: number) => number {
  const perYear = (x1 - x0) / (to - from);
  return (year) => round(x0 + (year - from) * perYear);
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

/** The horizon: the level line a scene stands on, at 0.7. `fade` dissolves one end toward the words. */
export function Horizon({
  y,
  from = 0,
  to = 400,
  order = 0,
  fade,
}: {
  y: number;
  from?: number;
  to?: number;
  /** Position in the drawing's arrival. */
  order?: number;
  /** The end that dissolves, on the side where the text beside the drawing sits. */
  fade?: "start" | "end";
}) {
  const gradient = useId();

  if (!fade) {
    return (
      <line
        x1={from}
        y1={y}
        x2={to}
        y2={y}
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(order)}
      />
    );
  }

  const reach = (to - from) * 0.38;
  const [clear, full] = fade === "start" ? [from, from + reach] : [to, to - reach];
  return (
    <g>
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1={clear} y1="0" x2={full} y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* y2 differs by a hair so the gradient has a box to paint in. */}
      <line
        x1={from}
        y1={y}
        x2={to}
        y2={y + 0.01}
        stroke={`url(#${gradient})`}
        pathLength={1}
        className="art-draw"
        style={step(order)}
      />
    </g>
  );
}

/**
 * The discs of the sun: a still white wash, the halo that breathes on it, and
 * the dawn disc. Dawn laid straight on the blue sky mixes to a grey-green; on
 * the wash it reads as cream, as it does on white.
 */
function SunLight({ cx, cy, r, halo }: { cx: number; cy: number; r: number; halo: number }) {
  const reach = round(r * halo);
  return (
    <>
      <circle cx={cx} cy={cy} r={reach} className="fill-white/80" />
      <circle
        cx={cx}
        cy={cy}
        r={reach}
        className="art-breathe fill-dawn/40"
        style={{ ...loop({ dur: 9 }), "--art-low": 0.55 } as CSSProperties}
      />
      <circle cx={cx} cy={cy} r={r} className="fill-dawn" />
    </>
  );
}

/** The sun at first light, a drawing's one dawn shape (small, a dawn point); clip it to the sky on a group around it. */
export function Sun({
  cx,
  cy,
  r,
  order = 0,
  halo = 1.7,
  rise,
  edge = false,
}: {
  cx: number;
  cy: number;
  r: number;
  /** Position in the drawing's arrival. */
  order?: number;
  /** The halo's radius as a multiple of r. Larger is warmer: the closing scene's is the largest. */
  halo?: number;
  /** Rise into place from this many units lower: the sun clearing the horizon. */
  rise?: number;
  /** Draw the disc's edge at 0.55, from the left over the top. */
  edge?: boolean;
}) {
  const outline = edge ? (
    <path
      d={`M${cx - r} ${cy}a${r} ${r} 0 0 1 ${2 * r} 0a${r} ${r} 0 0 1 ${-2 * r} 0`}
      opacity="0.55"
      pathLength={1}
      className="art-draw"
      style={step(order + 0.5, 1.4)}
    />
  ) : null;

  if (rise !== undefined) {
    return (
      <g
        className="art-rise"
        style={{ ...step(order, 2.2), "--art-rise": `${rise}px` } as CSSProperties}
      >
        <g stroke="none">
          <SunLight cx={cx} cy={cy} r={r} halo={halo} />
        </g>
        {outline}
      </g>
    );
  }

  const light = (
    <g stroke="none" className="art-fade" style={step(order)}>
      <SunLight cx={cx} cy={cy} r={r} halo={halo} />
    </g>
  );

  return outline ? (
    <g>
      {light}
      {outline}
    </g>
  ) : (
    light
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

/** A far-off bird: [x, y, size, wingbeat delay in seconds]. */
type Bird = readonly [x: number, y: number, size: number, beat: number];

/** Far-off birds flying toward the light: the flock glides, and each bird beats its wings slowly. */
export function Birds({
  flock,
  order = 0,
  dur = 24,
}: {
  /** Nearest first: each later bird is drawn a little fainter. */
  flock: readonly Bird[];
  /** Position of the first bird in the drawing's arrival. */
  order?: number;
  /** Seconds for one glide out and back. */
  dur?: number;
}) {
  return (
    <g className="art-glide" style={loop({ dur })}>
      {flock.map(([x, y, size, beat], index) => (
        <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
          <g className="art-flap" style={loop({ dur: round(2.6 + index * 0.3), delay: beat })}>
            <path
              d="M-9 0q4.5-6 9-1q4.5-5 9 1"
              opacity={Math.max(0.3, round(0.85 - index * 0.12, 2))}
              className="art-fade"
              style={step(order + index, 0.8)}
            />
          </g>
        </g>
      ))}
    </g>
  );
}

/** A star: [x, y, size]. */
type Star = readonly [x: number, y: number, size: number];

/** Stars giving way to morning: sparkles high in the sky that start bright and settle at 0.3; they never vanish. */
export function Stars({
  stars,
  order = 0,
}: {
  stars: readonly Star[];
  /** Position in the drawing's arrival: they give way as the sun arrives. */
  order?: number;
}) {
  return (
    <g>
      {stars.map(([x, y, size], index) => {
        const arm = round(2.5 * size);
        return (
          <path
            key={index}
            d={`M${x} ${round(y - arm)}v${round(2 * arm)}M${round(x - arm)} ${y}h${round(2 * arm)}`}
            opacity="0.3"
            className="art-wane"
            style={
              { ...step(round(order + index * 0.15, 2), 2.4), "--art-from": 0.85 } as CSSProperties
            }
          />
        );
      })}
    </g>
  );
}

/** A marker post on a level line (an upright and a small ring): a step reached, set a little further out each time. */
export function Marker({
  x,
  y,
  h = 26,
  r = 3.5,
  order = 0,
  opacity,
}: {
  x: number;
  /** The y of the line it stands on. */
  y: number;
  /** Height from the line to the centre of the ring. */
  h?: number;
  /** Radius of the ring. */
  r?: number;
  /** Position in the drawing's arrival. */
  order?: number;
  /** 0.55 or 0.3 for a far marker; full by default. */
  opacity?: number;
}) {
  return (
    <g opacity={opacity} className="art-rise" style={step(order, 0.9)}>
      <path d={`M${x} ${y}V${y - h + r}`} />
      <circle cx={x} cy={y - h} r={r} className="fill-white/70" />
    </g>
  );
}

/** A line still being drawn: dashes that keep travelling along `d` (drawn in the direction of travel), toward the open. */
export function Onward({
  d,
  order = 0,
  dur = 7,
  opacity = 0.55,
}: {
  d: string;
  /** Position in the drawing's arrival. */
  order?: number;
  /** Seconds for the dashes to travel one step. */
  dur?: number;
  opacity?: number;
}) {
  return (
    <g className="art-fade" style={step(order)}>
      <path d={d} opacity={opacity} strokeDasharray="3 9" className="art-flow" style={loop({ dur })} />
    </g>
  );
}
