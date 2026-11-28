import { useId } from "react";
import { Glints, Plate, Sun, step } from "../primitives";

/**
 * A round window onto the still water: the member portal as something you can
 * look into before you can go in. The horizon carries on, fainter, on both
 * sides of the frame, so the window reads as a view of the same water rather
 * than a picture of it. Decorative, so it carries no label.
 *
 * It is a window and not a key on purpose: on the legacy page a key means a
 * member's own Bitcoin key, which Cryspar never holds.
 *
 * Motion: the frame draws and its glass arrives, the horizon crosses it and
 * carries on outside, then the sun and its light on the water arrive inside.
 * The sun breathes and the light shimmers.
 */
export function PortalWindow({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 36 400 228" className={className} play={play}>
      <defs>
        {/* The part of the glass above the horizon. */}
        <clipPath id={sky}>
          <path d="M108.55 160A92 92 0 1 1 291.45 160z" />
        </clipPath>
      </defs>

      {/* The glass, a little lighter than the sky around it. */}
      <circle
        cx="200"
        cy="150"
        r="92"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(1)}
      />

      <g clipPath={`url(#${sky})`}>
        <Sun cx={224} cy={160} r={30} order={5} />
        <path
          d="M194 160a30 30 0 0 1 60 0"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(5)}
        />
      </g>

      {/* One thin band of cloud, high in the glass. */}
      <path
        d="M142 104h50M158 115h72"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(4)}
      />

      {/* The horizon in the glass, and the same line carrying on outside. */}
      <path
        d="M108.55 160h182.9"
        opacity="0.7"
        pathLength={1}
        className="art-draw"
        style={step(2)}
      />
      <path d="M96 160H8" opacity="0.3" pathLength={1} className="art-draw" style={step(3)} />
      <path d="M304 160h88" opacity="0.3" pathLength={1} className="art-draw" style={step(3)} />

      <Glints cx={224} top={172} rows={4} spread={0.7} order={6} />

      {/* The frame: its outer edge and the edge of the glass. */}
      <circle cx="200" cy="150" r="104" pathLength={1} className="art-draw" style={step(0)} />
      <circle
        cx="200"
        cy="150"
        r="92"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />
    </Plate>
  );
}
