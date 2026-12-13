import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";
import type { AboutPractice } from "@/content/types";

/**
 * One sign for each practice, keyed by the practice's id in
 * src/content/about.ts. They sit beside each practice's heading, so they
 * carry no label, and all of them stay cool.
 *
 * - Sources, published: an open book, its pages written on both sides.
 * - One conversation: two speech bubbles, one answering the other.
 * - Your counsel reads it first: an agreement, and a reading lens over it.
 * - Payment details, only in private: an envelope, sealed.
 * - Your keys stay with you: a whole key, at rest. Nothing leads away from it.
 * - No trackers: a browser window holding the page and nothing else.
 *
 * Motion: the six draw one after another. Then only the reading lens moves,
 * drifting slowly along the lines it reads; everything else is settled.
 */
export function PracticeMark({
  id,
  index = 0,
  className,
}: {
  id: AboutPractice["id"];
  /** The position in its list, so the list draws in order. */
  index?: number;
  className?: string;
}) {
  const place = (part: number) => index * 1.6 + part * 0.7;
  const at = (part: number) => step(place(part));

  if (id === "sources") {
    const left = "M24 14c-5-3.5-12-4.5-19-3v25c7-1.5 14-.5 19 3";
    const right = "M24 14c5-3.5 12-4.5 19-3v25c-7-1.5-14-.5-19 3";
    return (
      <Mark className={className}>
        <path d={`${left}z${right}z`} stroke="none" className="art-fade fill-white/70" style={at(1)} />
        <path d={`${left}${right}`} pathLength={1} className="art-draw" style={at(0)} />
        <path d="M24 14v25" pathLength={1} className="art-draw" style={at(0.6)} />
        <path
          d="M9 18c4-.8 7.5-.5 11 .8M9 23c4-.8 7.5-.5 11 .8M9 28c4-.8 7.5-.5 11 .8M39 18c-4-.8-7.5-.5-11 .8M39 23c-4-.8-7.5-.5-11 .8M39 28c-2.8-.6-5.2-.5-7.5.3"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.2)}
        />
      </Mark>
    );
  }

  if (id === "consultation") {
    const first =
      "M10 7.5h16a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5H15.5L10 29.5v-5.2a5 5 0 0 1-5-4.8v-7a5 5 0 0 1 5-5z";
    const second =
      "M22 19h16a5 5 0 0 1 5 5v7a5 5 0 0 1-5 4.8v5.2l-5.5-5H22a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5z";
    return (
      <Mark className={className}>
        <path d={first} stroke="none" className="art-fade fill-white/70" style={at(0.5)} />
        <path d={first} opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M10.5 13.5h14M10.5 18.5h6"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.8)}
        />
        <path d={second} stroke="none" className="art-fade fill-white/70" style={at(1.4)} />
        <path d={second} pathLength={1} className="art-draw" style={at(1.2)} />
        <path
          d="M22.5 25.5h15M22.5 30.5h9"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.9)}
        />
      </Mark>
    );
  }

  if (id === "counsel") {
    return (
      <Mark className={className}>
        <path d="M7 5h17l7 7v31H7z" stroke="none" className="art-fade fill-white/70" style={at(0.5)} />
        <path d="M7 5h17l7 7v31H7z" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M24 5v7h7M12 16h14M12 21h14M12 26h14M12 31h9"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.7)}
        />
        {/* The lens reads along the lines, slowly. */}
        <g
          className="art-drift"
          style={{ ...loop({ dur: 14 }), "--art-shift": "2.5px" } as CSSProperties}
        >
          <circle cx="30" cy="30" r="7.5" stroke="none" className="art-fade fill-white/70" style={at(1.5)} />
          <circle cx="30" cy="30" r="7.5" pathLength={1} className="art-draw" style={at(1.4)} />
          <path d="M35.3 35.3l6 6" pathLength={1} className="art-draw" style={at(1.9)} />
        </g>
      </Mark>
    );
  }

  if (id === "payment") {
    return (
      <Mark className={className}>
        <rect
          x="6"
          y="12.5"
          width="36"
          height="24"
          rx="2"
          stroke="none"
          className="art-fade fill-white/70"
          style={at(0.5)}
        />
        <rect x="6" y="12.5" width="36" height="24" rx="2" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M6.8 35.7l12.8-10.4M41.2 35.7l-12.8-10.4"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={at(0.8)}
        />
        <path d="M6.8 13.3L24 27l17.2-13.7" pathLength={1} className="art-draw" style={at(0.8)} />
        {/* The seal, where the flap closes. */}
        <circle cx="24" cy="27" r="4.2" stroke="none" className="art-fade fill-white/70" style={at(1.6)} />
        <circle cx="24" cy="27" r="4.2" pathLength={1} className="art-draw" style={at(1.6)} />
        <circle cx="24" cy="27" r="1.4" stroke="none" className="art-rise fill-tide" style={at(2)} />
      </Mark>
    );
  }

  if (id === "keys") {
    return (
      <Mark className={className}>
        <circle cx="13" cy="24" r="7.5" stroke="none" className="art-fade fill-white/70" style={at(0.5)} />
        <circle cx="13" cy="24" r="7.5" pathLength={1} className="art-draw" style={at(0)} />
        <circle
          cx="13"
          cy="24"
          r="2.3"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.8)}
        />
        <path d="M20.5 24H43M36 24v5M40.5 24v6.5" pathLength={1} className="art-draw" style={at(0.9)} />
      </Mark>
    );
  }

  /* No trackers: the page, and nothing behind it. */
  return (
    <Mark className={className}>
      <rect x="5" y="9" width="38" height="30" rx="3" stroke="none" className="art-fade fill-white/70" style={at(0.5)} />
      <rect x="5" y="9" width="38" height="30" rx="3" pathLength={1} className="art-draw" style={at(0)} />
      <path d="M5 15.5h38" opacity="0.55" pathLength={1} className="art-draw" style={at(0.7)} />
      <g stroke="none" className="art-fade fill-tide" style={at(0.9)}>
        <circle cx="9.5" cy="12.25" r="1.1" />
        <circle cx="13.2" cy="12.25" r="1.1" />
      </g>
      <path
        d="M10 22h22M10 27h28M10 32h15"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(1.2)}
      />
    </Mark>
  );
}
