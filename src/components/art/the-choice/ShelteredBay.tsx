import { useId } from "react";
import { Glints, Horizon, Plate, Sun, step } from "../primitives";

/*
 * The canvas is 400 wide, and the band from y = 50 to 288 is shown. The
 * horizon is at y = 120, and the sun sits on it right of centre, over the
 * mouth of the bay.
 */
const HORIZON = 120;
const SUN_X = 292;
const VIEW = "0 50 400 238";

/*
 * The two headlands, low arms of land reaching in from either side, each in
 * profile: a gently rolling skyline that runs down to a point at the mouth,
 * then the waterline on the bay. Each is nearer, so lower and deeper, toward
 * the frame. The outline is open; the wash closes along the frame, where no
 * line is drawn.
 */
const LEFT_EDGE =
  "M0 135C24 131 52 128 76 128.5C104 129 118 133 138 133C160 133 176 131 196 133.5C222 136.5 240 142 252 147.5C232 149.5 150 156 0 167";
const RIGHT_EDGE =
  "M400 133C384 133 370 135 358 138.5C348 141.5 340 145 334 149.5C352 151 376 154 400 159";

/* Still water inside the bay, away from the light: faint level strokes, longer as they come nearer. */
const STILL = "M40 182h22M90 206h34M20 236h46M352 191h22M344 234h40";

/**
 * Making the choice: a sheltered bay at first light. Two headlands hold the
 * near water calm: what a plan puts in place in life, and the people you
 * love provided for from the start. Between their tips the mouth stays open
 * to the sea, and the morning's light comes in through it, across the calm
 * water, toward where you stand: the possibility kept open.
 *
 * The sun is the drawing's one dawn shape. It means light arriving, never an
 * outcome: nothing here pictures revival, return or anyone waking, and
 * nothing travels out toward it. The words beside it carry the meaning, so
 * it carries no label.
 *
 * Motion: the horizon and the near bank draw; the headlands draw in from
 * either side; the still water draws; the sun rises out of the sea and its
 * light reaches in through the mouth, row by row. Afterwards only the light
 * moves: the halo breathes and the glints shimmer. The land and the still
 * water stay still.
 */
export function ShelteredBay({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  const words = useId();
  return (
    <Plate viewBox={VIEW} className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the sea as it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
        {/* The left edge, toward the words: what reaches it dissolves there, as the horizon does. */}
        <linearGradient id={`${words}-ramp`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="96" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id={words} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300">
          <rect x="0" y="0" width="400" height="300" stroke="none" fill={`url(#${words}-ramp)`} />
        </mask>
      </defs>

      {/* The sun on the horizon, over the mouth of the bay, a little more than half risen. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN_X} cy={HORIZON - 4} r={24} rise={12} edge order={2.6} />
      </g>

      {/* The horizon fades toward the words on the left. */}
      <Horizon y={HORIZON} to={400} fade="start" order={0} />

      <g mask={`url(#${words})`}>
        {/* The near bank, where you stand. */}
        <path
          d="M0 281c50-6 132-8 204-3"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(0.5)}
        />

        {/* The left headland: a quiet wash of land, and the outline drawn over it. */}
        <path d={`${LEFT_EDGE}z`} stroke="none" className="art-fade fill-sky/60" style={step(1)} />
        <path d={LEFT_EDGE} pathLength={1} className="art-draw" style={step(1)} />
      </g>

      {/* The right headland, the same way. */}
      <path d={`${RIGHT_EDGE}z`} stroke="none" className="art-fade fill-sky/60" style={step(1.4)} />
      <path d={RIGHT_EDGE} pathLength={1} className="art-draw" style={step(1.4)} />

      {/* The bay's still water. */}
      <path d={STILL} opacity="0.3" pathLength={1} className="art-draw" style={step(2)} />

      {/* The light, coming in through the mouth across the calm water. */}
      <Glints cx={SUN_X} top={128} rows={6} spread={0.6} order={3.2} />
    </Plate>
  );
}
