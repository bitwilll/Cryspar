import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

export type FeeSign = "standby" | "care" | "research" | "legacy";

/**
 * One sign for each of the four things the fee pays for. They sit beside the
 * item's title, so they carry no label. The research sign carries the dawn:
 * research is the part of the fee that looks furthest ahead.
 *
 * Motion: each draws itself in four steps (the research sign’s light comes
 * up in a fifth), and one part of three of them keeps moving: the watch hand
 * turns, the level in the vessel breathes and the light on the base pair
 * under study breathes. The signed document stays still.
 *
 * `order` offsets the arrival so that the list plays in sequence.
 */
export function FeeMark({
  sign,
  order = 0,
  className,
}: {
  sign: FeeSign;
  order?: number;
  className?: string;
}) {
  const at = (index: number) => step(order + index);

  if (sign === "standby") {
    /* A watch kept running: this part depends most on timing. */
    return (
      <Mark className={className}>
        <circle cx="24" cy="27" r="16" pathLength={1} className="art-draw" style={at(0)} />
        <path d="M24 11V6.5M20 5.5h8" pathLength={1} className="art-draw" style={at(1)} />
        <path
          d="M24 14.5v2.5M36.5 27H34M24 39.5V37M11.5 27H14"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
        {/* The unpainted circle keeps the hand turning about the centre. */}
        <g className="art-turn" style={loop({ dur: 60 })}>
          <circle cx="24" cy="27" r="11" stroke="none" />
          <path
            d="M24 27V18.5"
            pathLength={1}
            className="art-draw"
            style={{ ...at(3), "--art-dur": "1.4s" } as CSSProperties}
          />
        </g>
        <circle cx="24" cy="27" r="1.6" stroke="none" className="art-fade fill-tide" style={at(3)} />
      </Mark>
    );
  }

  if (sign === "care") {
    /* A vessel for liquid nitrogen: a flask within a flask, and the level kept inside it. */
    return (
      <Mark className={className}>
        <path
          d="M16.5 26h15v6.5a6.5 6.5 0 0 1-6.5 6.5h-2a6.5 6.5 0 0 1-6.5-6.5z"
          stroke="none"
          className="art-fade fill-sky/60"
          style={at(3)}
        />
        <rect
          x="11.5"
          y="12"
          width="25"
          height="32"
          rx="10.5"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path d="M19 12V7h10v5M16 7h16" pathLength={1} className="art-draw" style={at(1)} />
        <rect
          x="16.5"
          y="17"
          width="15"
          height="22"
          rx="6.5"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
        <g className="art-breathe" style={{ ...loop({ dur: 9 }), "--art-low": 0.35 } as CSSProperties}>
          <path
            d="M16.5 26h15"
            opacity="0.7"
            pathLength={1}
            className="art-draw"
            style={{ ...at(3), "--art-dur": "1.4s" } as CSSProperties}
          />
        </g>
      </Mark>
    );
  }

  if (sign === "research") {
    /*
     * The double helix, with one base pair under study and the dawn behind
     * it. The light sits behind the strands, between them and clear of the
     * next rung down.
     */
    return (
      <Mark className={className}>
        <g className="art-breathe" style={{ ...loop({ dur: 7 }), "--art-low": 0.6 } as CSSProperties}>
          <circle
            cx="24"
            cy="21"
            r="5"
            stroke="none"
            className="art-fade fill-dawn"
            style={at(4)}
          />
        </g>
        <path
          d="M13 5C13 11.9 35 17.1 35 24S13 36.1 13 43"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <path
          d="M35 5C35 11.9 13 17.1 13 24S35 36.1 35 43"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <path
          d="M18 8.5h12M17.5 27h13M18 39.5h12"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
        <path d="M17.5 21h13" pathLength={1} className="art-draw" style={at(3)} />
      </Mark>
    );
  }

  /* A document put in order and signed. */
  return (
    <Mark className={className}>
      <path d="M12 5.5h16l8 8v29H12z" pathLength={1} className="art-draw" style={at(0)} />
      <path d="M28 5.5v8h8" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
      <path
        d="M17 20.5h14M17 26h14"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(2)}
      />
      <path
        d="M17 37.5C18.5 33.5 20 31.5 21 32.5C22 33.5 20.5 37 22 37C23.5 37 24 33.5 25.5 34C26.6 34.4 25.6 37 27 37C28.3 37 29 36 31 36"
        pathLength={1}
        className="art-draw"
        style={at(3)}
      />
    </Mark>
  );
}
