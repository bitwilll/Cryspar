import { Marker, Onward, Plate, Sun, step } from "../primitives";

/* The canvas is 600 x 160. The line runs level at y = 104; the sky is everything above it. */
const LINE = 104;

/* Where the line begins: a small solid dot at x = 24, r 3.2. The line leaves from its edge. */
const ORIGIN = 24;
const LEAVES = 27;

/*
 * The four marker posts, an equal step apart, the newest last. Each comes
 * with the stretch of line that reaches it: `line` is that stretch's place in
 * the arrival, `post` the post's. The posts are steps, not dates (the moments
 * beside the drawing carry the years), so they are not a time scale.
 */
const STEPS = [
  { x: 144, line: 1, post: 2.2 },
  { x: 264, line: 2.6, post: 3.8 },
  { x: 384, line: 4.2, post: 5.4 },
  { x: 504, line: 5.8, post: 7 },
] as const;

/*
 * The dawn point, high in open sky over the right of the scene: 58 units
 * above the line and clear of the newest post, so the line never runs into
 * it. Its halo reaches from y 32 to y 60.
 */
const DAWN = { x: 548, y: 46, r: 8 };

/**
 * The line keeps moving: the boundary of what medicine can restore, carried a
 * little further out each time. From a small origin the line runs level
 * across the water past four marker posts, set an equal step apart, the
 * newest last. Past the newest post the line is still being drawn, in
 * travelling dashes that run on out of the frame. A small dawn point stands in
 * the sky above, clear of the line: the light over the whole scene, never the
 * place the line arrives. Nothing on the line pictures what lies beyond it.
 *
 * The moments beside the drawing carry the dates, so it carries no label.
 *
 * Used on the home page ("The line keeps moving") and on /hope, beside the
 * list of moments.
 *
 * Motion: the origin appears and the light on the near water draws; then the
 * line runs out stretch by stretch, left to right, each post settling as the
 * line reaches it; then the dashes, and the dawn point last. Afterwards the
 * dashes keep travelling on (one idea) and the dawn point breathes (the
 * other).
 */
export function MovingLine({ className, play }: { className?: string; play?: boolean }) {
  return (
    <Plate viewBox="0 0 600 160" className={className} play={play}>
      {/* Light on the near water: faint, and still. */}
      <path
        d="M56 128h40M200 140h64M330 126h36M436 146h56M100 152h28"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(0.5)}
      />

      <circle
        cx={ORIGIN}
        cy={LINE}
        r="3.2"
        stroke="none"
        className="art-fade fill-tide"
        style={step(0)}
      />

      {STEPS.map(({ x, line, post }, index) => (
        <g key={x}>
          <path
            d={`M${index === 0 ? LEAVES : STEPS[index - 1].x} ${LINE}H${x}`}
            pathLength={1}
            className="art-draw"
            style={step(line, 0.5)}
          />
          <Marker x={x} y={LINE} h={30} order={post} />
          {/* The post's reflection, settling with it. */}
          <path
            d={`M${x} ${LINE + 8}v10`}
            opacity="0.3"
            className="art-fade"
            style={step(post, 0.9)}
          />
        </g>
      ))}

      {/* Past the newest post the line is still being drawn, on out of the frame. */}
      <Onward d={`M512 ${LINE}H600`} order={7.8} />

      {/* The drawing's one dawn shape: a small sun in open sky, not on the line's path. */}
      <Sun cx={DAWN.x} cy={DAWN.y} r={DAWN.r} order={9} />
    </Plate>
  );
}
