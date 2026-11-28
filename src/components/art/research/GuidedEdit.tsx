import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";

/** Base pairs on the unwound strand, one of them at the chosen place (x = 200). */
const rungs = Array.from({ length: 19 }, (_, index) => 38 + index * 18);
/** The guide matches five letters, centred on the chosen place. */
const guideTicks = [164, 182, 200, 218, 236];

/**
 * The primer's first paragraph as a diagram: DNA drawn unwound as two rails
 * and their base pairs; a short guide made of RNA, held by the Cas9 protein
 * (the wash), lies over the matching letters; the chosen place is the light.
 * It shows the principle only. The figure caption says what it shows.
 *
 * Motion: the strand draws, the protein's wash fades in, the guide settles
 * over its match and the chosen place (a ringed dawn point where its base
 * pair would be) arrives last. The guide hovers and the
 * chosen place breathes.
 */
export function GuidedEdit({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 48 400 120" className={className}>
      <g className="art-fade" style={step(3)}>
        <ellipse cx="200" cy="108" rx="64" ry="48" stroke="none" className="fill-sky/60" />
      </g>
      <ellipse
        cx="200"
        cy="108"
        rx="64"
        ry="48"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(3)}
      />

      <path d="M20 104h360" pathLength={1} className="art-draw" style={step(0)} />
      <path d="M20 140h360" pathLength={1} className="art-draw" style={step(1)} />
      <g opacity="0.55" className="art-fade" style={step(2)}>
        {rungs
          .filter((x) => x !== 200)
          .map((x) => (
            <line key={x} x1={x} x2={x} y1="109" y2="135" />
          ))}
        <path d="M200 109v6M200 129v6" />
      </g>

      <g className="art-float" style={{ ...loop({ dur: 9 }), "--art-lift": "-3px" } as CSSProperties}>
        <path d="M164 80h72" pathLength={1} className="art-draw" style={step(5)} />
        <path
          d={guideTicks.map((x) => `M${x} 80v8`).join("")}
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(6)}
        />
      </g>

      {/* The chosen place: the one base pair the guide is centred on, drawn as the light. */}
      <g className="art-breathe" style={{ ...loop({ dur: 8 }), "--art-low": 0.6 } as CSSProperties}>
        <circle cx="200" cy="122" r="6" stroke="none" className="art-fade fill-dawn" style={step(7.5)} />
      </g>
      <circle cx="200" cy="122" r="6" pathLength={1} className="art-draw" style={step(7.5)} />
    </Plate>
  );
}
