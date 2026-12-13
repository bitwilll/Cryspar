import type { CSSProperties } from "react";
import type { ChoiceGroundworkId } from "@/content/types";
import { Mark, loop, step } from "../primitives";

/**
 * A part that arrives inside a looping group. The loop's timing has its own
 * variable, but this resets the arrival's length explicitly, so a part never
 * inherits a duration from a group around it.
 */
function arrive(index: number): CSSProperties {
  return { ...step(index), "--art-dur": "initial" } as CSSProperties;
}

/**
 * One sign for each of the four things preservation rests on, keyed by the
 * item's id in src/content/the-choice.ts. They accompany the item's title,
 * so they carry no label.
 *
 * - Consent: a sheet, signed. The signature is the decision itself.
 * - A standby plan: a marker post standing ready on a level line, with a
 *   signal either side of its ring.
 * - Your wishes, in writing: two sheets, one over the other (the will, and
 *   the directives behind it), the front one sealed.
 * - Funding: two equal discs, US dollars and Bitcoin, whose lines arrive
 *   side by side at one agreed point, confirmed.
 *
 * None of them carries a dawn shape: they are the practical groundwork, and
 * they stay cool.
 *
 * Motion: the four draw one after another, across the row. Then one part of
 * three of them keeps moving: the last stroke of the signature breathes,
 * the signal breathes, and dashes travel along the two lines of funding.
 * The sealed sheets stay still: they are fixed things.
 */
export function GroundworkMark({
  id,
  index = 0,
  className,
}: {
  id: ChoiceGroundworkId;
  /** The position of the item in its list, so the row draws in order. */
  index?: number;
  className?: string;
}) {
  /* Each mark starts two places after the one before it. */
  const place = (part: number) => index * 2 + part;
  const at = (part: number) => step(place(part));

  if (id === "consent") {
    return (
      <Mark className={className}>
        <path d="M12 6.5h16l8 8v27H12z" stroke="none" className="art-fade fill-white/70" style={at(0)} />
        <path d="M12 6.5h16l8 8v27H12z" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M28 6.5v8h8M17 19.5h12M17 25h12"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        {/* The signature, written in one stroke, and the line it is signed on. */}
        <path
          d="M16.5 35.5c1.6-4.6 3.6-6.2 4.4-4.2c.8 2-1.4 4.4.6 4.4c1.8 0 2.6-3.4 4.4-3.4c1.4 0 1 2.4 2.6 2.4"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 7 }), "--art-low": 0.3, "--art-high": 0.7 } as CSSProperties}
        >
          <path d="M16.5 38.5h14" pathLength={1} className="art-draw" style={arrive(place(2.5))} />
        </g>
      </Mark>
    );
  }

  if (id === "standby") {
    return (
      <Mark className={className}>
        <path d="M4 39h40" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        <path d="M24 39V21.5" pathLength={1} className="art-draw" style={at(0.5)} />
        <circle cx="24" cy="17" r="4.5" stroke="none" className="art-fade fill-white/70" style={at(1)} />
        <circle cx="24" cy="17" r="4.5" pathLength={1} className="art-draw" style={at(1)} />
        {/* Ready: a signal either side of the ring, breathing. */}
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 6 }), "--art-low": 0.3, "--art-high": 0.85 } as CSSProperties}
        >
          <path
            d="M16.1 10.4a10.5 10.5 0 0 0 0 13.2M31.9 10.4a10.5 10.5 0 0 1 0 13.2"
            pathLength={1}
            className="art-draw"
            style={arrive(place(1.8))}
          />
        </g>
      </Mark>
    );
  }

  if (id === "documents") {
    return (
      <Mark className={className}>
        {/* The directives, behind: only the edges that show past the will. */}
        <path
          d="M16 36.5H10V9.5h14l5 5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        {/* The will, in front, written and sealed. */}
        <path d="M16 14.5h14l7 7v22H16z" stroke="none" className="art-fade fill-white/70" style={at(0.5)} />
        <path d="M16 14.5h14l7 7v22H16z" pathLength={1} className="art-draw" style={at(0.5)} />
        <path
          d="M30 14.5v7h7M21 27h11M21 32h6"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.5)}
        />
        <circle cx="31" cy="37" r="3.5" pathLength={1} className="art-draw" style={at(2)} />
        <circle cx="31" cy="37" r="1.2" stroke="none" className="art-fade fill-tide" style={at(2)} />
      </Mark>
    );
  }

  /* Funding: two equal ways to pay, arriving side by side at one agreed point. */
  const ways = ["M15.5 13.5C24 13.5 24 22 30.3 22", "M15.5 34.5C24 34.5 24 26 30.3 26"];
  return (
    <Mark className={className}>
      {ways.map((d) => (
        <g key={d}>
          <path d={d} opacity="0.3" pathLength={1} className="art-draw" style={at(1)} />
          <g className="art-fade" style={at(2)}>
            <path d={d} strokeDasharray="2 4" className="art-flow" style={loop({ dur: 5 })} />
          </g>
        </g>
      ))}
      {[13.5, 34.5].map((cy) => (
        <g key={cy}>
          <circle cx="9.5" cy={cy} r="6" stroke="none" className="art-fade fill-white/70" style={at(0)} />
          <circle cx="9.5" cy={cy} r="6" pathLength={1} className="art-draw" style={at(0)} />
        </g>
      ))}
      <circle cx="37" cy="24" r="7" stroke="none" className="art-fade fill-white/70" style={at(1.5)} />
      <circle cx="37" cy="24" r="7" pathLength={1} className="art-draw" style={at(1.5)} />
      <path d="M33.6 24.4l2.3 2.3l4.2-4.8" pathLength={1} className="art-draw" style={at(2.5)} />
    </Mark>
  );
}
