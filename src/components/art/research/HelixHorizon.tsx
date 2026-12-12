import { useId, type CSSProperties } from "react";
import { Glints, Plate, Sun, loop, step } from "../primitives";
import { helix } from "./helix";

const twist = helix({
  x0: 26,
  x1: 302,
  cy: 118,
  amp: 33,
  period: 92,
  rungsPerPeriod: 10,
  minRung: 24,
});

/**
 * Research page opening: a double helix held in the still air above a level
 * horizon, with the sun at first light on the line. Preservation is the
 * stillness; the helix is the tool being studied, and the morning is the
 * possibility the work keeps open. It accompanies the page title, so it
 * carries no label.
 *
 * Motion: the horizon draws, the two strands draw and their near halves
 * follow, the base pairs fade in, then the sun arrives and its light
 * shimmers. The helix keeps floating very slightly.
 */
export function HelixHorizon({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 64 400 216" className={className} play={play}>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height="200" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${sky})`}>
        <Sun cx={326} cy={200} r={30} order={5} />
        <path
          d="M296 200a30 30 0 0 1 60 0"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(5)}
        />
      </g>

      <line
        x1="0"
        y1="200"
        x2="400"
        y2="200"
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />

      <g className="art-float" style={loop({ dur: 12 })}>
        <g opacity="0.3">
          {twist.strands.map((d, index) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="art-draw"
              style={{ ...step(1 + index), "--art-dur": "1.8s" } as CSSProperties}
            />
          ))}
        </g>
        <g opacity="0.4" className="art-fade" style={step(4)}>
          {twist.rungs.map(([x, y1, y2]) => (
            <line key={x} x1={x} x2={x} y1={y1} y2={y2} />
          ))}
        </g>
        {twist.near.map((d, index) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            className="art-draw"
            style={step(2 + index * 0.35)}
          />
        ))}
      </g>

      <Glints cx={326} top={212} rows={5} spread={0.8} order={5.5} />
    </Plate>
  );
}
