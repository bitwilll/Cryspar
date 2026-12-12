import { Onward, Plate, Sun, step } from "../primitives";

/**
 * The two signs at the head of the evidence ledger. They are the same span
 * drawn twice, on the same 320 x 72 canvas, so the columns can be compared at
 * a glance.
 *
 * - Established: one unbroken line from a post to a post, on firm ground.
 *   The result has been carried all the way across.
 * - Frontier: the same span, still being built. It leaves the same post as a
 *   solid line as far as the work has reached, its crown, and carries on in
 *   dashes toward the far post, where a point of dawn light waits. A bridge
 *   under construction, not a line running out: the dashes are the line being
 *   extended.
 *
 * They sit above the column headings ("What has been shown", "The frontier")
 * and repeat them, so they carry no label.
 *
 * Motion: the established span draws itself across, its far post and its wash
 * arrive as it lands, and then it stays still, as a settled thing does. The
 * frontier span draws as far as it has been built; then its dashes keep
 * travelling forward along the rest of the line, toward the light at the far
 * post, which breathes.
 */

/* The span is part of one circle: chord 264, rise 40, centre (160, 251.8). */
const SPAN = "M28 54A237.8 237.8 0 0 1 292 54";
/* The same circle split at its crown: the part already built, and the part ahead. */
const BUILT = "M28 54A237.8 237.8 0 0 1 160 14";
const AHEAD = "M160 14A237.8 237.8 0 0 1 292 54";

export function EstablishedSign({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 0 320 72" className={className}>
      {/* The wash under the span rests on the ground, between the posts. */}
      <path
        d={`${SPAN}L288 58H32z`}
        stroke="none"
        className="art-fade fill-haze"
        style={step(10, 0.9)}
      />
      <path
        d="M6 58h18M32 58h256M296 58h18"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <circle cx="28" cy="58" r="4" pathLength={1} className="art-draw" style={step(1)} />
      <path d={SPAN} pathLength={1} className="art-draw" style={step(2, 1.8)} />
      <circle
        cx="292"
        cy="58"
        r="4"
        pathLength={1}
        className="art-draw"
        style={step(10, 0.9)}
      />
    </Plate>
  );
}

export function FrontierSign({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 0 320 72" className={className}>
      {/* Firm ground under the built half; the ground ahead is surveyed, in dashes. */}
      <path d="M6 58h18M32 58h128" opacity="0.55" pathLength={1} className="art-draw" style={step(0)} />
      <path
        d="M168 58h120M296 58h18"
        opacity="0.3"
        strokeDasharray="2 8"
        className="art-fade"
        style={step(3)}
      />
      <circle cx="28" cy="58" r="4" pathLength={1} className="art-draw" style={step(1)} />
      <path d={BUILT} pathLength={1} className="art-draw" style={step(2, 1.1)} />

      {/* The rest of the span, being drawn on: its dashes travel toward the far post. */}
      <Onward d={AHEAD} order={7} dur={6} opacity={1} />

      {/* The far post, not yet reached: a point of dawn light inside a faint dashed ring. */}
      <Sun cx={292} cy={58} r={4} halo={1.6} order={8} />
      <circle
        cx="292"
        cy="58"
        r="4"
        opacity="0.55"
        strokeDasharray="1.6 2.6"
        className="art-fade"
        style={step(8, 0.9)}
      />
    </Plate>
  );
}
