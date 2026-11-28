import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";
import { arrive } from "./motion";

/* The two ways out of the coin. */
const routes = "M21 24c8 0 9.5-9.5 17.5-9.5M21 24c8 0 9.5 9.5 17.5 9.5";

/**
 * One sign per part of a legacy plan, keyed by the instrument's id in
 * src/content/legacy.ts. They accompany the instrument's name, so they are
 * decorative and carry no label.
 *
 * - Will and directives: a written sheet with a seal.
 * - Bitcoin inheritance: a coin, and two lines that run straight from it to
 *   the people chosen, with nothing in between to hold it.
 * - Revival reserve: a closed box set down on the horizon, waiting.
 * - Key and document continuity: a sheet, and a key that exists only as
 *   separate pieces, because no party holds a complete one.
 *
 * Motion: the four draw one after another, down the list. Then the Bitcoin
 * lines keep travelling, the water under the reserve keeps its light, and the
 * pieces of the key take turns. The will stays still: it is a fixed thing.
 */
export function InstrumentMark({
  id,
  index = 0,
  className,
}: {
  /** The instrument's id. An id this file does not know draws a plain sheet. */
  id: string;
  /** The position of the row in its list, so the list draws in order. */
  index?: number;
  className?: string;
}) {
  /* Each mark starts two places after the one above it and takes three. */
  const place = (part: number) => index * 2 + part;
  const at = (part: number) => step(place(part));

  if (id === "bitcoin-inheritance") {
    return (
      <Mark className={className}>
        <circle cx="11.5" cy="24" r="9.5" pathLength={1} className="art-draw" style={at(0)} />
        <circle
          cx="11.5"
          cy="24"
          r="5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        {/* The way there is drawn as what travels along it: nothing stands on the line. */}
        <g className="art-fade" style={at(1)}>
          <path d={routes} strokeDasharray="2 4" className="art-flow" style={loop({ dur: 9 })} />
        </g>
        <g stroke="none" className="fill-tide">
          <circle cx="41.5" cy="14.5" r="3.5" className="art-rise" style={at(2)} />
          <circle cx="41.5" cy="33.5" r="3.5" className="art-rise" style={at(2.5)} />
        </g>
      </Mark>
    );
  }

  if (id === "revival-reserve") {
    return (
      <Mark className={className}>
        <path d="M5 31h38" pathLength={1} className="art-draw" style={at(0)} />
        <rect
          x="13"
          y="12"
          width="22"
          height="19"
          rx="1.5"
          stroke="none"
          className="art-fade fill-white/70"
          style={at(1)}
        />
        <path
          d="M13 31V13.5a1.5 1.5 0 0 1 1.5-1.5h19a1.5 1.5 0 0 1 1.5 1.5V31"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <path d="M13 19h22M24 19v4.5" pathLength={1} className="art-draw" style={at(2)} />
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 8 }), "--art-low": 0.25, "--art-high": 0.7 } as CSSProperties}
        >
          <path
            d="M16 37h16M20 42.5h8"
            pathLength={1}
            className="art-draw"
            style={arrive(place(3))}
          />
        </g>
      </Mark>
    );
  }

  if (id === "key-and-document-continuity") {
    const piece = (delay: number) =>
      ({ ...loop({ dur: 9, delay }), "--art-low": 0.5 }) as CSSProperties;
    return (
      <Mark className={className}>
        {/* The sheet stands over the middle of the key. */}
        <path d="M15.5 4.5h11l6.5 6.5v13.5H15.5z" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M26.5 4.5V11H33M20 15h8.5M20 20h8.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        {/* The key, in three pieces that never touch. */}
        <g className="art-breathe" style={piece(0)}>
          <path
            d="M17.5 36a6 6 0 1 1-12 0a6 6 0 0 1 12 0h4"
            pathLength={1}
            className="art-draw"
            style={arrive(place(2))}
          />
        </g>
        <g className="art-breathe" style={piece(-3)}>
          <path d="M25.5 36h6" pathLength={1} className="art-draw" style={arrive(place(2.5))} />
        </g>
        <g className="art-breathe" style={piece(-6)}>
          <path
            d="M35.5 36h7.5v3.5M38 36v5"
            pathLength={1}
            className="art-draw"
            style={arrive(place(3))}
          />
        </g>
      </Mark>
    );
  }

  /* Will and directives, and the fallback for an unknown id: a written sheet. */
  return (
    <Mark className={className}>
      <path d="M13 6.5h15l8 8v27H13z" pathLength={1} className="art-draw" style={at(0)} />
      <path d="M28 6.5v8h8" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
      <path
        d="M18.5 21h12M18.5 27h12M18.5 33h5"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(1)}
      />
      {id === "will-and-directives" ? (
        <>
          <circle cx="29.5" cy="34.5" r="4" pathLength={1} className="art-draw" style={at(2)} />
          <circle cx="29.5" cy="34.5" r="1.25" stroke="none" className="art-fade fill-tide" style={at(2)} />
        </>
      ) : null}
    </Mark>
  );
}
