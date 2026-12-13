import type { CSSProperties } from "react";
import type { FamilyGain } from "@/content/types";
import { Mark, Onward, loop, step } from "../primitives";

/* A small leaf, drawn from its stem along +x: 11 long and 5 wide. */
const LEAF = "M0 0C3-3.4 7.5-3.4 11 0C7.5 3.4 3 3.4 0 0Z";

/**
 * One sign for each thing the family gains, in the order of `gains.items` in
 * src/content/families.ts. Each accompanies its heading, so they carry no
 * label.
 *
 * - Provided for from the start: a seedling on level ground, its roots below.
 *   The roots are the provision, in place from the start, as in the young
 *   tree at the top of the page. Nothing here moves.
 * - Your wishes, in writing: a sheet with two lines and a signature, in your
 *   own hand.
 * - A team that knows your wishes: a lit window. Someone is there, and the
 *   light is on. The light in it breathes, slowly.
 * - A letter from you: a sealed letter held above still water, whose line
 *   carries on ahead of it as a line still being drawn. Nothing is shown
 *   arriving or being read.
 *
 * None of them carries dawn: these are what the family has in life, not the
 * possibility kept open, and none is warmer than the others.
 *
 * Motion: the four draw one after another. Afterwards the window's light
 * breathes and the letter's line keeps travelling: one moving thing per sign,
 * and only where the subject moves.
 */
export function GainMark({
  id,
  index = 0,
  className,
}: {
  id: FamilyGain["id"];
  /** The sign's place in the row, so the row draws in order. */
  index?: number;
  className?: string;
}) {
  const at = (part: number) => step(index * 2.5 + part * 0.8);

  if (id === "provided") {
    const leaf = (x: number, y: number, angle: number, part: number) => (
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <path d={LEAF} stroke="none" className="art-fade fill-white/70" style={at(part)} />
        <path d={LEAF} pathLength={1} className="art-draw" style={at(part)} />
      </g>
    );
    return (
      <Mark className={className}>
        <path d="M5 29.5h38" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        {/* The roots: what is in place from the start. */}
        <path
          d="M24 30.5c-1.5 3.6-5 6.2-9.5 7.2M24 30.5c1.5 3.6 5 6.2 9.5 7.2M24 30.5v8.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.5)}
        />
        <path d="M24 29.5V13" pathLength={1} className="art-draw" style={at(0.5)} />
        {leaf(24, 21.5, -148, 1.2)}
        {leaf(24, 16.5, -32, 1.6)}
      </Mark>
    );
  }

  if (id === "wishes") {
    return (
      <Mark className={className}>
        <path d="M11 5h17l9 9v29H11z" stroke="none" className="art-fade fill-white/70" style={at(0)} />
        <path d="M11 5h17l9 9v29H11z" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M28 5v9h9M16 20h15M16 26h15"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        {/* The signature: a few strokes in your own hand. */}
        <path
          d="M16 36.5c1.6-3.4 3.2-4.4 3.4-1.9c.2 2.3 1.7 2.3 3.2.2c1.3-1.8 2.5-1.7 2.9.1c.4 1.6 1.6 1.7 3.5.4"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
      </Mark>
    );
  }

  if (id === "team") {
    const pane = "M14 39V19a10 10 0 0 1 20 0v20z";
    return (
      <Mark className={className}>
        {/* The light inside, breathing: someone is there. */}
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 7 }), "--art-low": 0.4 } as CSSProperties}
        >
          <path d={pane} stroke="none" className="art-fade fill-white/70" style={at(1)} />
        </g>
        <path d={pane} pathLength={1} className="art-draw" style={at(0)} />
        <path d="M24 9v30M14 25h20" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
        {/* The sill. */}
        <path d="M10 42.5h28" pathLength={1} className="art-draw" style={at(1.5)} />
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <rect
        x="6"
        y="12"
        width="24"
        height="17"
        rx="2"
        stroke="none"
        className="art-fade fill-white/70"
        style={at(0)}
      />
      <rect x="6" y="12" width="24" height="17" rx="2" pathLength={1} className="art-draw" style={at(0)} />
      <path d="M7.5 13.5l10.5 8 10.5-8" pathLength={1} className="art-draw" style={at(1)} />
      <path
        d="M7.5 27.5l8-6M28.5 27.5l-8-6"
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={at(1)}
      />
      {/* The seal, where the flap meets. */}
      <circle cx="18" cy="21.5" r="1.8" stroke="none" className="art-rise fill-tide" style={at(1.4)} />
      {/* The still water it is held above, carried forward as a line still being drawn, as on /legacy. */}
      <path d="M3 36.5h25" opacity="0.55" pathLength={1} className="art-draw" style={at(0.5)} />
      <Onward d="M30 36.5H46" order={index * 2.5 + 1.6} dur={5} opacity={0.85} />
    </Mark>
  );
}
