import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";
import { WaterLight } from "./WaterLight";

/**
 * A place in the arrival for a part that sits inside a looping group. The
 * loop's timing is inherited, so the arrival has to state its own length or
 * it would take as long as one turn of the loop.
 */
function arrive(index: number, dur = 1.4): CSSProperties {
  return { ...step(index), "--art-dur": `${dur}s` } as CSSProperties;
}


/**
 * The empty state for letters: a sealed letter held above still water, with
 * its light on the surface below. Decorative, so it carries no label.
 *
 * Motion: the horizon and the envelope draw, the seal arrives last; then the
 * letter floats and the light under it shimmers.
 */
export function LetterAfloat({ className, play }: { className?: string; play?: boolean }) {
  return (
    <Plate viewBox="0 0 240 156" className={className} play={play}>
      <line x1="0" x2="240" y1="112" y2="112" opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />

      <g className="art-float" style={loop({ dur: 10 })}>
        <rect x="76" y="24" width="88" height="60" rx="4" stroke="none" className="art-fade fill-white/70" style={arrive(1)} />
        <rect x="76" y="24" width="88" height="60" rx="4" pathLength={1} className="art-draw" style={arrive(1)} />
        <path d="M77.5 28.5l42.5 30.5 42.5-30.5" pathLength={1} className="art-draw" style={arrive(3)} />
        <path
          d="M77.5 80.5l28-23M162.5 80.5l-28-23"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={arrive(4)}
        />
        {/* The seal. It stays still: the letter floats and the light below shimmers, and that is enough. */}
        <g stroke="none" className="art-fade" style={arrive(7)}>
          <circle cx="120" cy="59" r="10" className="fill-dawn/40" />
          <circle cx="120" cy="59" r="5.5" className="fill-dawn" />
        </g>
      </g>

      <WaterLight cx={120} top={122} rows={3} order={5} />
    </Plate>
  );
}
