import type { CSSProperties } from "react";
import { Plate, Sun, step } from "../primitives";

/** A place in the arrival, with its own length in seconds. */
function timed(index: number, dur: number): CSSProperties {
  return { ...step(index), "--art-dur": `${dur}s` } as CSSProperties;
}

/**
 * "Plan for both outcomes": one line that becomes two. The upper branch ends
 * now, shared out among heirs. The lower branch runs on as a broken line,
 * because nothing about it is certain, toward something kept waiting.
 *
 * It accompanies the page title, so it carries no label.
 *
 * Motion: the line draws from today, forks, and each branch finishes in turn.
 * The light at the far end breathes.
 */
export function TwoOutcomes({ className, play }: { className?: string; play?: boolean }) {
  return (
    <Plate viewBox="0 6 240 110" className={className} play={play}>
      {/* Today, and the single line from it. */}
      <path d="M14 62H84" pathLength={1} className="art-draw" style={timed(0, 0.6)} />
      <circle cx="12" cy="62" r="3.5" stroke="none" className="art-fade fill-tide" style={step(0)} />

      {/* To heirs, now. */}
      <path d="M84 62C108 62 104 36 128 36H150" pathLength={1} className="art-draw" style={timed(3, 0.8)} />
      <path d="M150 36C166 36 168 16 181 16" pathLength={1} className="art-draw" style={timed(6, 0.6)} />
      <path d="M150 36H181" pathLength={1} className="art-draw" style={timed(6, 0.6)} />
      <path d="M150 36C166 36 168 56 181 56" pathLength={1} className="art-draw" style={timed(6, 0.6)} />
      {[16, 36, 56].map((y, index) => (
        <circle
          key={y}
          cx="186"
          cy={y}
          r="4.5"
          className="art-rise fill-white/70"
          style={step(8 + index)}
        />
      ))}

      {/* Held in reserve: a broken line, and the light it is kept for. */}
      <path d="M84 62C108 62 104 100 128 100H150" pathLength={1} className="art-draw" style={timed(3, 0.8)} />
      <path
        d="M158 100H200"
        opacity="0.55"
        strokeDasharray="2 7"
        className="art-fade"
        style={step(7)}
      />
      <Sun cx={216} cy={100} r={6.5} order={8} />
    </Plate>
  );
}
