import { useId } from "react";
import { Plate, Sun, loop, step } from "../primitives";

const HORIZON = 150;

/** The low sun: its centre sits under the horizon, so only its top has risen. */
const SUN = { cx: 256, cy: 158, r: 20 };

/** Where the low sun's edge meets the horizon, either side of its centre. */
const CHORD = Math.sqrt(SUN.r ** 2 - (SUN.cy - HORIZON) ** 2);

/** Its first light on the water: short near the horizon, longer and fainter toward the viewer. */
const LIGHT = [
  { d: "M249 160h14", opacity: 0.6 },
  { d: "M241 170h28", opacity: 0.45 },
  { d: "M233 183h48", opacity: 0.3 },
];

/**
 * The site's own scene at first light, for the page that has not been
 * written yet: a level horizon, a low sun just clearing it, and a dashed
 * outline where the risen sun would stand, as if the rest of the picture is
 * still to be drawn. Decorative, so it carries no label.
 *
 * Motion: the horizon draws, the outline appears and its dashes travel slowly
 * round it, then the low sun arrives and its light reaches the water. The sun
 * breathes.
 */
export function EmptyHorizon({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 36 400 190" className={className} play={play}>
      <defs>
        {/* Everything above the horizon: the sun shows only the part that has risen. */}
        <clipPath id={sky}>
          <rect x="0" y="36" width="400" height={HORIZON - 36} />
        </clipPath>
      </defs>

      <path d="M0 150h400" opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />

      {/* One high, thin band of cloud, so the sky is not blank. */}
      <path
        d="M40 70h82M68 82h118"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />

      {/* Where the risen sun would stand: a line still being drawn. */}
      <g opacity="0.75" className="art-fade" style={step(2)}>
        <path
          d="M214 150a42 42 0 0 1 84 0"
          strokeDasharray="4 8"
          className="art-flow"
          style={loop({ dur: 16 })}
        />
      </g>

      {/* The low sun: disc and halo cut off at the horizon, and its edge drawn in. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN.cx} cy={SUN.cy} r={SUN.r} order={4} />
      </g>
      <path
        d={`M${(SUN.cx - CHORD).toFixed(2)} ${HORIZON}A${SUN.r} ${SUN.r} 0 0 1 ${(SUN.cx + CHORD).toFixed(2)} ${HORIZON}`}
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(4)}
      />

      {LIGHT.map((row, index) => (
        <path
          key={row.d}
          d={row.d}
          opacity={row.opacity}
          pathLength={1}
          className="art-draw"
          style={step(5 + index * 0.6)}
        />
      ))}
    </Plate>
  );
}
