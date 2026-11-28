import { Plate, loop, step } from "../primitives";

/** The sheet's reflection, row by row: broken level strokes as wide as the sheet. */
const reflection = [
  { d: "M146 246h40M196 246h58", opacity: 0.5 },
  { d: "M152 256h26M188 256h44M240 256h10", opacity: 0.38 },
  { d: "M162 268h34M208 268h30", opacity: 0.25 },
];

/**
 * The fine print as one plain sheet standing on the horizon: a few short
 * headings, each with its lines under it, and its reflection in the water
 * below. No sun: this page promises nothing. Decorative, so it carries no
 * label.
 *
 * Motion: the horizon and the sheet draw, the headings and their lines are
 * written in order, and the reflection under the sheet shimmers.
 */
export function PlainSheet({ className, play }: { className?: string; play?: boolean }) {
  return (
    <Plate viewBox="0 40 400 250" className={className} play={play}>
      <path
        d="M140 236V62h102l18 18v156z"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(1)}
      />
      <path d="M36 236h328" opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />
      <path
        d="M140 236V62h102l18 18v156"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />
      <path d="M242 62v18h18" opacity="0.55" pathLength={1} className="art-draw" style={step(2)} />

      {/* Three statements: a heading, then its lines. */}
      <path d="M156 98h38" pathLength={1} className="art-draw" style={step(3)} />
      <path
        d="M156 111h88M156 123h70"
        opacity="0.4"
        pathLength={1}
        className="art-draw"
        style={step(3.5)}
      />
      <path d="M156 147h28" pathLength={1} className="art-draw" style={step(4.5)} />
      <path
        d="M156 160h88M156 172h80"
        opacity="0.4"
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />
      <path d="M156 196h46" pathLength={1} className="art-draw" style={step(6)} />
      <path d="M156 209h62" opacity="0.4" pathLength={1} className="art-draw" style={step(6.5)} />

      {reflection.map((row, index) => (
        <g key={row.d} opacity={row.opacity}>
          <g className="art-breathe" style={loop({ dur: 6 + index * 1.5, delay: -index * 2 })}>
            <path d={row.d} pathLength={1} className="art-draw" style={step(6 + index * 0.6)} />
          </g>
        </g>
      ))}
    </Plate>
  );
}
