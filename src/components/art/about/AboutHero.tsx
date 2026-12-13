import { useId } from "react";
import { Birds, Glints, Horizon, Plate, Sun, step } from "../primitives";

/* The plan: a sheet with a folded corner, standing on the near shore. */
const SHEET = "M84 188h40l14 14v42H84z";

/**
 * The about page in one picture, as its heading and lede say it: you need
 * not choose between hope and a plan. Both are in the one scene.
 *
 * - On the near shore, a sealed plan: the people you love provided for from
 *   the start. It stays still: what is in place does not need to move.
 * - On the far horizon, the sun at first light, sitting on the water: the
 *   hope, a possibility kept open. It is light arriving, never an outcome,
 *   and it stands for nothing achieved.
 * - Between them, a few far birds crossing toward the light.
 *
 * Near things sit low and to the left, far things high and to the right, so
 * the picture reads forward. The horizon dissolves on the left, toward the
 * words, so nothing on the shore has to cross it. The plan is the site's
 * sealed-plan sign (TwoContinuities, TwoFutures); the young tree belongs to
 * /families, so it is not drawn here.
 *
 * It repeats the words beside it, so it carries no label.
 *
 * Motion: the horizon and the shore draw first, then the plan arrives and is
 * sealed, the birds arrive and the sun comes up last. Afterwards the light
 * breathes and shimmers on the water, and the birds glide.
 */
export function AboutHero({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 70 400 206" className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height="172" />
        </clipPath>
      </defs>

      {/* The sun first, so the horizon across its halo stays whole. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={306} cy={172} r={30} order={6} edge />
      </g>
      <Horizon y={172} from={150} to={400} fade="start" />
      {/* Four rows, so the nearest stays clear of the shore line. */}
      <Glints cx={306} top={183} rows={4} order={6} />

      {/* The near shore. */}
      <path
        d="M22 250c52-6 128-8 212-3"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />

      {/* The plan, sealed: a sheet, its folded corner, lines of writing and a seal. */}
      <path d={SHEET} stroke="none" className="art-fade fill-white/70" style={step(1.5)} />
      <path d={SHEET} pathLength={1} className="art-draw" style={step(1.5)} />
      <path
        d="M124 188v14h14M94 212h30M94 222h30M94 232h16"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(2.5)}
      />
      <circle cx="124" cy="232" r="5" pathLength={1} className="art-draw" style={step(3)} />
      <circle
        cx="124"
        cy="232"
        r="1.8"
        stroke="none"
        className="art-fade fill-tide"
        style={step(3)}
      />

      <Birds
        flock={[
          [190, 118, 1, 0],
          [214, 104, 0.8, -0.9],
          [234, 124, 0.66, -1.7],
        ]}
        order={4.5}
      />
    </Plate>
  );
}
