import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";
import type { AboutWork } from "@/content/types";

/* The storage vessel: a narrow neck, shoulders and a body with rounded feet. */
const VESSEL =
  "M21 6.5v4.5c0 3-8 4-8 9v17a3.5 3.5 0 0 0 3.5 3.5h15a3.5 3.5 0 0 0 3.5-3.5v-17c0-5-8-6-8-9V6.5";

/**
 * One sign for each of the three kinds of work, keyed by the item's id in
 * src/content/about.ts. They sit beside each item's heading, so they carry no
 * label. All three stay cool: the page's one dawn is in its opening drawing.
 *
 * - Preservation and long-term care: the storage vessel standing on a level
 *   line, a vessel within a vessel, with the level kept inside it.
 * - Research: the double helix, upright as it is usually drawn so that it
 *   reads at this size, held in the still air above the same level line, as
 *   the research page's opening drawing holds it above the horizon.
 * - A plan for the people you love: a sealed plan, and one line from it that
 *   divides to reach three people, each filled in: provided for.
 *
 * Motion: the three draw one after another along the row. Then the level in
 * the vessel breathes and the helix floats very slightly, one idea each. The
 * plan stays still: it is in place.
 */
export function WorkMark({
  id,
  index = 0,
  className,
}: {
  id: AboutWork["id"];
  /** The position in its list, so the row draws in order. */
  index?: number;
  className?: string;
}) {
  const place = (part: number) => index * 2.5 + part * 0.8;
  const at = (part: number) => step(place(part));

  if (id === "preservation") {
    return (
      <Mark className={className}>
        <path d={`${VESSEL}z`} stroke="none" className="art-fade fill-white/70" style={at(1)} />
        <path
          d="M17.5 26h13v10a2.5 2.5 0 0 1-2.5 2.5h-8a2.5 2.5 0 0 1-2.5-2.5z"
          stroke="none"
          className="art-fade fill-sky/60"
          style={at(2)}
        />
        <path d="M5.5 40.5h7.5M35 40.5h7.5" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        <path d={VESSEL} pathLength={1} className="art-draw" style={at(0.5)} />
        <path d="M18.5 6.5h11" pathLength={1} className="art-draw" style={at(1)} />
        <path
          d="M17.5 21.5V36a2.5 2.5 0 0 0 2.5 2.5h8a2.5 2.5 0 0 0 2.5-2.5V21.5"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={at(1.5)}
        />
        {/* The level kept inside, breathing. */}
        <g className="art-breathe" style={{ ...loop({ dur: 9 }), "--art-low": 0.35 } as CSSProperties}>
          <path d="M17.5 26h13" opacity="0.8" pathLength={1} className="art-draw" style={at(2)} />
        </g>
      </Mark>
    );
  }

  if (id === "research") {
    return (
      <Mark className={className}>
        {/* The level line, at the height of the vessel's, so the row stands on one ground. */}
        <path d="M8 40.5h32" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        {/* Held in the still air above it, floating very slightly, as on the research page. */}
        <g className="art-float" style={{ ...loop({ dur: 9 }), "--art-lift": "-1.5px" } as CSSProperties}>
          {/* Two strands crossing at y 12.5 and 27.5. */}
          <path
            d="M15 5C15 11 33 14 33 20S15 29 15 35"
            pathLength={1}
            className="art-draw"
            style={at(0.4)}
          />
          <path
            d="M33 5C33 11 15 14 15 20S33 29 33 35"
            pathLength={1}
            className="art-draw"
            style={at(0.8)}
          />
          {/* Base pairs at the wide points, clear of both strands. */}
          <path
            d="M18.5 7.5h11M18.5 17.5h11M18.5 22.5h11M18.5 32.5h11"
            opacity="0.55"
            pathLength={1}
            className="art-draw"
            style={at(1.4)}
          />
        </g>
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <path d="M4.5 9h13l6 6v24h-19z" stroke="none" className="art-fade fill-white/70" style={at(0.5)} />
      <path d="M4.5 9h13l6 6v24h-19z" pathLength={1} className="art-draw" style={at(0)} />
      <path
        d="M17.5 9v6h6M8.5 20h10M8.5 25h10"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(0.7)}
      />
      <circle cx="15" cy="32" r="3.2" pathLength={1} className="art-draw" style={at(1.2)} />
      <circle cx="15" cy="32" r="1.1" stroke="none" className="art-fade fill-tide" style={at(1.2)} />
      {/* One line out of the plan, dividing to reach three people. */}
      <path
        d="M23.5 24h5c5 0 5-10 10-10h1.5M28.5 24h11.5M28.5 24c5 0 5 10 10 10h1.5"
        pathLength={1}
        className="art-draw"
        style={at(1.7)}
      />
      <g stroke="none" className="fill-tide">
        <circle cx="43" cy="14" r="3" className="art-rise" style={at(2.4)} />
        <circle cx="43" cy="24" r="3" className="art-rise" style={at(2.7)} />
        <circle cx="43" cy="34" r="3" className="art-rise" style={at(3)} />
      </g>
    </Mark>
  );
}
