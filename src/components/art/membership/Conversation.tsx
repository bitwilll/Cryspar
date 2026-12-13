import { useId } from "react";
import { Glints, Horizon, Plate, Ripples, Sun, step } from "../primitives";

/* The canvas is 400 wide. The horizon is y = 92 and the two ripples spread on the water at y = 168. */
const HORIZON = 92;
const WATER = 168;

/*
 * Each ripple: two still rings, and the three moving rings of `Ripples`,
 * which widen from inside the still ones to well past the middle. At rest
 * `Ripples` is 60.8 x 16.6 at this size, so the outer rings of the two
 * ripples, 110 apart, cross a little in the middle.
 */
const SIZE = 0.95;
const SOURCES = [145, 255] as const;
const STILL = [
  { rx: 20, ry: 5.5, opacity: 0.85 },
  { rx: 40.5, ry: 11, opacity: 0.55 },
] as const;

/**
 * The consultation page's drawing: one conversation. Two ripples spread on
 * still water and meet in the middle, on open water, with the low sun to the
 * right. It echoes the second step's sign, two rings that meet, at the scale
 * of a scene. There are no figures and no points at the centres: only the
 * rings, so the picture reads as water, never as a face.
 *
 * The sun sits on the horizon: this is the start of a visit's morning, and
 * light arriving, never an outcome. It accompanies the words beside it, so it
 * carries no label.
 *
 * Motion: the horizon draws, the still rings draw from the inside out, and
 * the sun rises with its light. Afterwards rings keep widening from each
 * centre and meeting in the middle (one idea), and the light breathes and
 * shimmers (the other). With reduced motion each ripple rests as three rings,
 * and the outer rings of the two cross in the middle.
 */
export function Conversation({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 44 400 160" className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the water while it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      {/* Drawn before the horizon so the horizon stays whole over the halo. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={318} cy={HORIZON} r={24} rise={10} edge order={3} />
      </g>
      <Horizon y={HORIZON} order={0} />
      <Glints cx={318} top={103} rows={3} spread={0.7} order={3.5} />

      {SOURCES.map((cx, side) => (
        <g key={cx}>
          {STILL.map(({ rx, ry, opacity }, ring) => (
            <ellipse
              key={rx}
              cx={cx}
              cy={WATER}
              rx={rx}
              ry={ry}
              opacity={opacity}
              pathLength={1}
              className="art-draw"
              style={step(1 + ring * 0.6 + side * 0.3)}
            />
          ))}
          <g className="art-fade" style={step(2.5 + side * 0.3)}>
            <Ripples cx={cx} cy={WATER} rings={3} size={SIZE} />
          </g>
        </g>
      ))}
    </Plate>
  );
}
