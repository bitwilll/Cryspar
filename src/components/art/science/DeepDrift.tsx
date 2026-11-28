import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";

/*
 * Two quiet drawings for the deep band, in white. They sit in its empty
 * margins, above and below the stages, and never behind text. Decorative, so
 * neither carries a label.
 */

const light = [
  { y: 12, d: "M34 12h58M148 12h104M298 12h66", opacity: 0.5, dur: 7 },
  { y: 27, d: "M86 27h84M226 27h62", opacity: 0.4, dur: 9 },
  { y: 44, d: "M136 44h50M246 44h72", opacity: 0.3, dur: 8 },
  { y: 63, d: "M178 63h54", opacity: 0.22, dur: 10 },
  { y: 84, d: "M204 84h26", opacity: 0.16, dur: 9 },
];

/**
 * Just under the waterline: the last of the surface light, as level dashes
 * that thin out and fade with depth.
 *
 * Motion: the dashes draw from the top down, then shimmer slowly.
 */
export function SurfaceLight({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 0 400 96" className={className}>
      {light.map((row, index) => (
        <g key={row.y} opacity={row.opacity}>
          <g
            className="art-breathe"
            style={{ ...loop({ dur: row.dur, delay: -index * 1.7 }), "--art-low": 0.45 } as CSSProperties}
          >
            <path d={row.d} pathLength={1} className="art-draw" style={step(index * 1.5)} />
          </g>
        </g>
      ))}
    </Plate>
  );
}

/* Level bands, as the site draws mist and far cloud: longer and denser toward the floor. */
const bands = [
  { d: "M178 24h88", opacity: 0.18, dur: 31, delay: -4, shift: 8 },
  { d: "M96 41h142", opacity: 0.26, dur: 25, delay: -15, shift: 10 },
  { d: "M204 58h158", opacity: 0.34, dur: 28, delay: -8, shift: 12 },
  { d: "M42 75h214", opacity: 0.42, dur: 34, delay: 0, shift: 9 },
  { d: "M150 92h226", opacity: 0.3, dur: 29, delay: -20, shift: 11 },
];

/**
 * At the bottom of the band: cold vapour lying level, the way it does over
 * liquid nitrogen as it slowly boils away.
 *
 * Motion: the bands draw from the top down, then slide a little from side to
 * side, each at its own slow pace.
 */
export function ColdVapour({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 0 400 104" className={className}>
      {bands.map((band, index) => (
        <g key={band.d} opacity={band.opacity}>
          <g
            className="art-drift"
            style={
              {
                ...loop({ dur: band.dur, delay: band.delay }),
                "--art-shift": `${band.shift}px`,
              } as CSSProperties
            }
          >
            <path d={band.d} pathLength={1} className="art-draw" style={step(index * 1.5)} />
          </g>
        </g>
      ))}
    </Plate>
  );
}
