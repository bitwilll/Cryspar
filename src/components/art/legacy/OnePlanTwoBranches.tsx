import { useId } from "react";
import { Glints, Horizon, Onward, Plate, Sun, step } from "../primitives";

/**
 * The legacy page in one picture: a sealed plan whose line divides in two,
 * one branch for each kind of continuity.
 *
 * - Now: a solid branch comes down to the near shore and ends in a small,
 *   steady light. It is in place from the start, so it does not move.
 * - Later: a line still being drawn travels out to the far horizon and sets a
 *   closed box down there, the reserve, at the edge of the morning light. The
 *   sun is light arriving: it stands for the possibility kept open, never for
 *   anything achieved. Nothing comes back along either line.
 *
 * Near things sit low and to the left, far things high and to the right, so
 * the picture reads forward, toward the sun. The far horizon starts clear on
 * the left, so the near branch never has to cross it.
 *
 * It repeats the paragraph beside it, so it carries no label.
 *
 * Motion: the plan draws first, then the two branches; the light on the near
 * shore settles, the box settles onto the horizon and the sun arrives last.
 * Afterwards the dashes keep travelling out along the long branch, and the
 * light breathes and shimmers on the water. The near light stays still.
 */
export function OnePlanTwoBranches({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 10 400 266" className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height="150" />
        </clipPath>
      </defs>

      <Horizon y={150} from={170} to={400} fade="start" />

      {/* The sun on the far horizon, and its light on the water. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={326} cy={150} r={30} order={6} edge />
      </g>
      <Glints cx={326} top={161} rows={4} order={6} />

      {/* The plan: one sheet, written and sealed. */}
      <path
        d="M28 30h52l18 18v72H28z"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(0.5)}
      />
      <path d="M28 30h52l18 18v72H28z" pathLength={1} className="art-draw" style={step(0.5)} />
      <path d="M80 30v18h18" opacity="0.55" pathLength={1} className="art-draw" style={step(1.5)} />
      <path
        d="M41 66h44M41 79h44M41 92h24"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(1.5)}
      />
      <circle cx="80" cy="103" r="7.5" pathLength={1} className="art-draw" style={step(2)} />
      <circle cx="80" cy="103" r="2.4" stroke="none" className="art-fade fill-tide" style={step(2)} />

      {/* One line leaves it and divides. */}
      <path d="M98 78h38" pathLength={1} className="art-draw" style={step(2.5)} />

      {/* Now: solid, down to the near shore and a small, steady light. */}
      <path d="M136 78c28 0 40 22 40 60v89" pathLength={1} className="art-draw" style={step(3)} />
      <path
        d="M28 256c52-5 120-6 198-2"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(3.5)}
      />
      <circle
        cx="176"
        cy="236"
        r="9"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(4.5)}
      />
      <circle cx="176" cy="236" r="4.5" stroke="none" className="art-rise fill-tide" style={step(4.5)} />

      {/* Later: a line still being drawn, out to where the reserve waits in the first light. */}
      <Onward d="M136 78c74 0 128 4 128 48" order={3.5} opacity={0.85} />
      <g className="art-rise" style={step(5)}>
        <rect x="246" y="126" width="36" height="24" rx="2.5" stroke="none" className="fill-white/70" />
        <rect x="246" y="126" width="36" height="24" rx="2.5" />
        <path d="M246 134.5h36M264 134.5v5.5" />
      </g>
      <path
        d="M252 161h24M257.5 171h13"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(5.5)}
      />

      <circle cx="136" cy="78" r="3.2" stroke="none" className="art-fade fill-tide" style={step(3)} />
    </Plate>
  );
}
