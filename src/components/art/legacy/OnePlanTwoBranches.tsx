import { useId } from "react";
import { Plate, Sun, loop, step } from "../primitives";
import { arrive } from "./motion";

/* The sun's light on the water: the rows `Glints` draws under x = 342. */
const light = [
  { y: 231, from: 333, to: 351 },
  { y: 241.6, from: 323.9, to: 357.1 },
  { y: 255.4, from: 315.6, to: 374.4 },
  { y: 272.4, from: 290.1, to: 384.9 },
];

/**
 * The legacy page in one picture: a sealed plan whose line divides in two.
 * The upper branch is short and ends now, at the several people it provides
 * for. The lower branch travels on and sets a closed box down on the far
 * horizon, where it waits. Nothing comes back along either line: the drawing
 * shows what is set aside, not what happens to it.
 *
 * It repeats the paragraph beside it, so it carries no label.
 *
 * Motion: the plan draws first, then the two branches in turn; the box
 * settles onto the horizon and the sun arrives last. Afterwards dashes keep
 * travelling along the long branch, and the light shimmers on the water.
 */
export function OnePlanTwoBranches({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height="220" />
        </clipPath>
      </defs>

      {/* The far horizon and the low sun on it. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={342} cy={220} r={32} order={7.5} />
        <path
          d="M310 220a32 32 0 0 1 64 0"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(7.5)}
        />
      </g>
      <path d="M0 220h400" opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />
      {/* Drawn here, not with `Glints`, so each row arrives on the drawing's own clock. */}
      {light.map((row, index) => (
        <g key={row.y} opacity={0.9 - index * 0.12}>
          <g
            className="art-breathe"
            style={loop({ dur: 5 + (index % 3) * 1.5, delay: -index * 1.3 })}
          >
            <line
              x1={row.from}
              x2={row.to}
              y1={row.y}
              y2={row.y}
              pathLength={1}
              className="art-draw"
              style={arrive(7.5 + index * 0.5)}
            />
          </g>
        </g>
      ))}

      {/* The plan: one sheet, written and sealed. */}
      <path
        d="M28 44h52l18 18v72H28z"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(1)}
      />
      <path d="M28 44h52l18 18v72H28z" pathLength={1} className="art-draw" style={step(1)} />
      <path d="M80 44v18h18" opacity="0.55" pathLength={1} className="art-draw" style={step(2)} />
      <path
        d="M41 80h44M41 93h44M41 106h24"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(2)}
      />
      <circle cx="80" cy="117" r="7.5" pathLength={1} className="art-draw" style={step(3)} />
      <circle cx="80" cy="117" r="2.4" stroke="none" className="art-fade fill-tide" style={step(3)} />

      {/* One line leaves it and divides. */}
      <path d="M98 92h38" pathLength={1} className="art-draw" style={step(3)} />

      {/* Now: to the people it provides for. */}
      <path d="M136 92c30 0 24-46 56-46h36" pathLength={1} className="art-draw" style={step(4)} />
      <path
        d="M228 46c22 0 26-24 48-24M228 46h50M228 46c22 0 26 24 48 24"
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />
      <g stroke="none" className="fill-tide">
        <circle cx="281.5" cy="22" r="4" className="art-rise" style={step(6)} />
        <circle cx="283.5" cy="46" r="4" className="art-rise" style={step(6.5)} />
        <circle cx="281.5" cy="70" r="4" className="art-rise" style={step(7)} />
      </g>

      {/* To wait: set down on the horizon. */}
      <g className="art-fade" style={step(5)}>
        <path
          d="M136 92c74 0 126 30 126 100"
          opacity="0.85"
          strokeDasharray="4 8"
          className="art-flow"
          style={loop({ dur: 7 })}
        />
      </g>
      <g className="art-rise" style={step(6.5)}>
        <rect x="244" y="196" width="36" height="24" rx="2.5" stroke="none" className="fill-white/70" />
        <rect x="244" y="196" width="36" height="24" rx="2.5" />
        <path d="M244 204.5h36M262 204.5v5.5" />
      </g>
      <path
        d="M250 231h24M255.5 241h13"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(7.5)}
      />

      <circle cx="136" cy="92" r="3.2" stroke="none" className="art-fade fill-tide" style={step(4)} />
    </Plate>
  );
}
