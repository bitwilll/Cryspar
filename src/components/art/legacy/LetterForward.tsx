import { useId } from "react";
import { Glints, Horizon, Onward, Plate, Sun, step } from "../primitives";

/**
 * A letter carried forward: a sealed letter held above still water, and a
 * line still being drawn from it toward the dawn on the far horizon. It
 * stands beside the band that links to letters on the legacy page, and
 * repeats what the band says, so it carries no label.
 *
 * The letter is only carried toward the light. Nothing is shown arriving,
 * opening or being read, and no one is drawn.
 *
 * Motion: the horizon and the letter draw, its seal arrives, the way forward
 * appears and the dawn comes last. Afterwards the dashes keep travelling
 * toward the light, and the light breathes and shimmers on the water. The
 * letter itself is still.
 */
export function LetterForward({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 44 400 162" className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height="160" />
        </clipPath>
      </defs>

      <Horizon y={160} />

      {/* The letter, sealed, held above the water. */}
      <rect
        x="62"
        y="66"
        width="86"
        height="58"
        rx="4"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(0.5)}
      />
      <rect
        x="62"
        y="66"
        width="86"
        height="58"
        rx="4"
        pathLength={1}
        className="art-draw"
        style={step(0.5)}
      />
      {/* The flap meets at the seal, and stops at its edge. */}
      <path
        d="M63.5 70.5l36.6 26.5M146.5 70.5l-36.6 26.5"
        pathLength={1}
        className="art-draw"
        style={step(1.5)}
      />
      <path
        d="M63.5 120.5l28-23M146.5 120.5l-28-23"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(2)}
      />
      <circle cx="105" cy="100.5" r="6" pathLength={1} className="art-draw" style={step(2.5)} />
      <circle cx="105" cy="100.5" r="2" stroke="none" className="art-fade fill-tide" style={step(2.5)} />

      {/* Its way forward: a line still being drawn, toward the light. */}
      <Onward d="M160 96c54 0 98 22 128 52" order={3.5} />

      {/* The dawn, half risen, and its light on the water. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={322} cy={160} r={24} order={5} edge />
      </g>
      <Glints cx={322} top={170} rows={3} order={5.5} />
    </Plate>
  );
}
