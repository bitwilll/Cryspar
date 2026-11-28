import { useId } from "react";
import { Glints, Plate, Sun, step } from "../primitives";
import { scatter } from "./scatter";

const SURFACE = 72;
const STEM_X = 128;
const BULB = { cx: STEM_X, cy: 226, r: 54 };
/* Four marks, evenly spaced, between the surface and the glass. */
const MARKS = [92, 112, 132, 152];

const glass = scatter({ cx: BULB.cx, cy: BULB.cy, r: BULB.r - 9, gap: 11, seed: 41 });

/**
 * Science page opening: the cold below the surface. Above the waterline the
 * low sun and its light keep moving. Below it a plain scale goes down, four
 * marks deep, to a round of scattered dots: a glass, held still. It
 * accompanies the page title, so it carries no label.
 *
 * Motion: the waterline draws, the sun arrives, the scale draws downward, and
 * the dots of the glass settle from the bottom up. After that only the
 * surface moves (the sun and its light); nothing below the line does.
 */
export function ColdBelow({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={SURFACE} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${sky})`}>
        <Sun cx={302} cy={SURFACE} r={34} order={2} />
        <path
          d={`M268 ${SURFACE}a34 34 0 0 1 68 0`}
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(2)}
        />
      </g>

      <line
        x1="0"
        y1={SURFACE}
        x2="400"
        y2={SURFACE}
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <Glints cx={302} top={SURFACE + 11} rows={5} spread={0.85} order={4} />

      {/* The scale: one line down from the surface, four marks on the way. */}
      <path
        d={`M${STEM_X} ${SURFACE}V${BULB.cy - BULB.r}`}
        pathLength={1}
        className="art-draw"
        style={step(3)}
      />
      {MARKS.map((y, index) => (
        <path
          key={y}
          d={`M${STEM_X} ${y}h9`}
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(4 + index)}
        />
      ))}

      {/* The glass at the bottom of it. */}
      <circle
        cx={BULB.cx}
        cy={BULB.cy}
        r={BULB.r}
        stroke="none"
        className="art-fade fill-white/70"
        style={step(7)}
      />
      <circle
        cx={BULB.cx}
        cy={BULB.cy}
        r={BULB.r}
        transform={`rotate(-90 ${BULB.cx} ${BULB.cy})`}
        pathLength={1}
        className="art-draw"
        style={step(7)}
      />
      <g stroke="none" fill="currentColor">
        {glass.map((point) => (
          <circle
            key={`${point.x}-${point.y}`}
            cx={point.x}
            cy={point.y}
            r="2"
            className="art-rise"
            style={step(8 + Math.round(point.rank * 4))}
          />
        ))}
      </g>
    </Plate>
  );
}
