import { useId, type CSSProperties } from "react";
import { Glints, Horizon, Plate, Sun, loop, step } from "../primitives";

/* The canvas is 400 x 260, with the horizon at y = 150 and the dawn right of center. */
const HORIZON = 150;
const SUN_X = 318;

/**
 * Letters forward: a sealed letter carried on still water, drifting toward
 * the dawn on the far horizon, whose light lies across the water ahead of it.
 * The sun is the only warm shape, so the seal stays cool.
 *
 * The letter is only carried toward the light. Nothing is shown arriving,
 * opening or being read, and no one is drawn. The words beside the drawing
 * say what it stands for, so it carries no label.
 *
 * Used beside the letters section on the home page and on /hope. (The
 * portal keeps `LetterAfloat`.)
 *
 * Motion: the horizon draws, then the letter, its flap, its folds and its
 * reflection, then the seal and the wake behind it; last the sun rises and
 * its light reaches across the water. Afterwards the light breathes and
 * shimmers, and the letter drifts and floats gently on the water.
 */
export function LettersForward({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 0 400 260" className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the water as it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      {/* The dawn: a low sun, half risen on the far horizon. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN_X} cy={HORIZON} r={28} rise={12} edge order={6} />
      </g>

      {/* The horizon fades toward the words on the left. */}
      <Horizon y={HORIZON} to={400} fade="start" order={0} />

      {/* Its light on the water: the path the letter is drifting toward. */}
      <Glints cx={SUN_X} top={160} rows={5} spread={0.9} order={6.5} />

      {/* The wake behind the letter, still. */}
      <path
        d="M70 206h22M58 214h28M76 222h14"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />

      {/* The letter, its seal and its reflection, carried on the water: one idea, drifting and floating. */}
      <g className="art-drift" style={{ ...loop({ dur: 16 }), "--art-shift": "7px" } as CSSProperties}>
        <g className="art-float" style={{ ...loop({ dur: 9 }), "--art-lift": "-3px" } as CSSProperties}>
          <rect
            x="104"
            y="176"
            width="60"
            height="40"
            rx="3"
            stroke="none"
            className="art-fade fill-white/70"
            style={step(1)}
          />
          <rect
            x="104"
            y="176"
            width="60"
            height="40"
            rx="3"
            pathLength={1}
            className="art-draw"
            style={step(1)}
          />
          <path d="M105.5 179.5l28.5 20 28.5-20" pathLength={1} className="art-draw" style={step(2)} />
          <path
            d="M105.5 213.5l19-15M162.5 213.5l-19-15"
            opacity="0.3"
            pathLength={1}
            className="art-draw"
            style={step(3)}
          />
          {/* The seal, cool: the warm light belongs to the sun ahead. */}
          <circle cx="134" cy="199.5" r="5.5" pathLength={1} className="art-draw" style={step(4)} />
          <circle cx="134" cy="199.5" r="2" stroke="none" className="art-fade fill-tide" style={step(4)} />
          <path
            d="M110 224h48M120 232h28"
            opacity="0.3"
            pathLength={1}
            className="art-draw"
            style={step(3)}
          />
        </g>
      </g>
    </Plate>
  );
}
