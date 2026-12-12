import { useId, type CSSProperties } from "react";
import { Plate, Sun, loop, step } from "../primitives";

/**
 * A place in the arrival for a part that sits inside a looping group. The
 * loop's timing is inherited, so the arrival has to state its own length or
 * it would take as long as one turn of the loop.
 */
function arrive(index: number, dur = 1.4): CSSProperties {
  return { ...step(index), "--art-dur": `${dur}s` } as CSSProperties;
}

const HORIZON = 112;

/** The low sun on the horizon, ahead of the letter. */
const SUN = { cx: 190, r: 13 };

/** The sun's first light on the water: short near the horizon, longer and fainter toward the viewer. */
const LIGHT = [
  { d: "M183 122h14", opacity: 0.6 },
  { d: "M177 132h26", opacity: 0.45 },
  { d: "M169 145h42", opacity: 0.3 },
];

/**
 * A letter carried forward: a sealed letter held above still water, drifting
 * slowly toward a low sun on the horizon. The light is the only warm shape,
 * so the seal stays cool. Decorative, so it carries no label.
 *
 * Used for the empty state of the portal's letters, and wherever the site
 * shows letters written for later.
 *
 * Motion: the horizon and the envelope draw and the seal arrives, then the
 * sun rises into place and its light reaches the water. The letter drifts to
 * and fro toward the light, and the sun breathes.
 */
export function LetterAfloat({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 0 240 156" className={className} play={play}>
      <defs>
        {/* Everything above the horizon, so the sun shows only its upper half. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="240" height={HORIZON} />
        </clipPath>
      </defs>

      <line
        x1="0"
        x2="240"
        y1={HORIZON}
        y2={HORIZON}
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />

      <g
        className="art-drift"
        style={{ ...loop({ dur: 14 }), "--art-shift": "7px" } as CSSProperties}
      >
        <rect
          x="40"
          y="36"
          width="80"
          height="54"
          rx="4"
          stroke="none"
          className="art-fade fill-white/70"
          style={arrive(1)}
        />
        <rect
          x="40"
          y="36"
          width="80"
          height="54"
          rx="4"
          pathLength={1}
          className="art-draw"
          style={arrive(1)}
        />
        <path d="M41.5 40.5l38.5 27.5 38.5-27.5" pathLength={1} className="art-draw" style={arrive(3)} />
        <path
          d="M41.5 86.5l25.5-21M118.5 86.5l-25.5-21"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={arrive(4)}
        />
        {/* The seal, cool: the warm light belongs to the sun ahead. */}
        <circle
          cx="80"
          cy="68"
          r="5"
          pathLength={1}
          className="art-draw fill-haze"
          style={arrive(5)}
        />
      </g>

      {/* The low sun: disc and halo cut off at the horizon, and its edge drawn in. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN.cx} cy={HORIZON} r={SUN.r} order={6} />
      </g>
      <path
        d={`M${SUN.cx - SUN.r} ${HORIZON}a${SUN.r} ${SUN.r} 0 0 1 ${SUN.r * 2} 0`}
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(6)}
      />

      {LIGHT.map((row, index) => (
        <path
          key={row.d}
          d={row.d}
          opacity={row.opacity}
          pathLength={1}
          className="art-draw"
          style={step(6.5 + index * 0.5)}
        />
      ))}
    </Plate>
  );
}
