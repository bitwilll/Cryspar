import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Plate, loop, step } from "../primitives";
import { arrive } from "./motion";

export type Holder = "you" | "bitwill" | "cryspar" | "counsel";

/* Each keeper starts two places after the one before it and takes three. */
const place = (index: number, part: number) => index * 2 + part;

/**
 * "Who holds what": one drawing per keeper, made to stand side by side in the
 * order you, BitWill, Cryspar, your own counsel. Each is a 104 x 104 canvas,
 * shown at exactly that size so the pen matches the marks on the page, with
 * its subject hard against the left edge so it lines up with the text under
 * it. The lanes between keepers are separate (`SignedLane`, `CopiesLane`).
 *
 * What each drawing claims, and where src/content/legacy.ts says it:
 * - You: the key and the seed phrase (rows of short words) stay inside a
 *   closed ring. ("Your keys stay with you: nobody at Cryspar will ask for
 *   them or for a seed phrase, and BitWill never holds them.")
 * - BitWill: three locked slips, apart from each other. No key anywhere.
 *   ("It holds encrypted instructions that it cannot read, and these are split
 *   and distributed across independent infrastructure.")
 * - Cryspar: plain copies of sheets, and a status line. No key, no slip.
 *   ("Copies of your will, directives and written wishes"; "The Cryspar
 *   portal shows only the status of your plan.")
 * - Your own counsel: the sealed originals. ("Your will and trusts rest with
 *   your own lawyers and trustees.")
 * The HTML captions beside the drawings say all of this, so the drawings
 * carry no label.
 *
 * Motion: the four draw in order. Afterwards only the status point on
 * Cryspar's side keeps breathing. The key never moves.
 */
export function HolderArt({
  who,
  index = 0,
  className,
}: {
  who: Holder;
  /** Position in the row, so the row draws in order. */
  index?: number;
  className?: string;
}) {
  const at = (part: number) => step(place(index, part));

  if (who === "you") {
    return (
      <Plate viewBox="0 0 104 104" className={className}>
        <circle cx="47" cy="52" r="46" pathLength={1} className="art-draw" style={at(0)} />

        {/* The key: a warm bow, a shaft, two teeth. */}
        <circle cx="29" cy="42" r="9" stroke="none" className="art-fade fill-dawn" style={at(2)} />
        <circle cx="29" cy="42" r="9" pathLength={1} className="art-draw" style={at(1)} />
        <path d="M38 42h35v7M65 42v5.5" pathLength={1} className="art-draw" style={at(1)} />

        {/* The seed phrase: a wallet's backup words. */}
        <path
          d="M23 62h8M36 62h8M49 62h8M62 62h8M23 71h8M36 71h8M49 71h8M62 71h8"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
      </Plate>
    );
  }

  if (who === "bitwill") {
    /* A locked slip: the instructions are there, and cannot be read. */
    const slip = (x: number, y: number, part: number) => (
      <g>
        <rect
          x={x}
          y={y}
          width="32"
          height="24"
          rx="2"
          stroke="none"
          className="art-fade fill-white/70"
          style={at(part)}
        />
        <rect
          x={x}
          y={y}
          width="32"
          height="24"
          rx="2"
          pathLength={1}
          className="art-draw"
          style={at(part)}
        />
        <path
          d={`M${x + 11} ${y + 10.5}h10v7.5h-10zM${x + 13} ${y + 10.5}v-2a3 3 0 0 1 6 0v2`}
          pathLength={1}
          className="art-draw"
          style={at(part + 0.5)}
        />
      </g>
    );
    return (
      <Plate viewBox="0 0 104 104" className={className}>
        {/* Split, and kept apart. */}
        <path
          d="M33 46l24-17M33 58l24 17M73 34v36"
          opacity="0.3"
          strokeDasharray="2 4"
          className="art-fade"
          style={at(2)}
        />
        {slip(1, 40, 0)}
        {slip(57, 9, 0.75)}
        {slip(57, 71, 1.5)}
      </Plate>
    );
  }

  if (who === "cryspar") {
    return (
      <Plate viewBox="0 0 104 104" className={className}>
        {/* Copies: two plain sheets, no seal. */}
        <path
          d="M13 16V4h34l14 14v42H49M47 4v14h14"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />
        <path
          d="M1 16h34l14 14v42H1z"
          stroke="none"
          className="art-fade fill-white/70"
          style={at(0)}
        />
        <path d="M1 16h34l14 14v42H1z" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M35 16v14h14M11 42h28M11 51h28M11 60h15"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1)}
        />

        {/* Plan status, and nothing more. */}
        <rect
          x="1"
          y="83"
          width="60"
          height="18"
          rx="9"
          pathLength={1}
          className="art-draw"
          style={at(2)}
        />
        <path d="M21 92h29" opacity="0.55" pathLength={1} className="art-draw" style={at(2)} />
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 6 }), "--art-low": 0.35 } as CSSProperties}
        >
          <circle
            cx="12"
            cy="92"
            r="3"
            stroke="none"
            className="art-fade fill-tide"
            style={arrive(place(index, 2))}
          />
        </g>
      </Plate>
    );
  }

  /* Your own counsel: the originals, written and sealed. */
  return (
    <Plate viewBox="0 0 104 104" className={className}>
      <path
        d="M13 23V11h34l14 14v56H49M47 11v14h14"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(1)}
      />
      <path
        d="M1 23h34l14 14v56H1z"
        stroke="none"
        className="art-fade fill-white/70"
        style={at(0)}
      />
      <path d="M1 23h34l14 14v56H1z" pathLength={1} className="art-draw" style={at(0)} />
      <path
        d="M35 23v14h14M11 49h28M11 58h28M11 67h13"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(1)}
      />
      <circle cx="34" cy="79" r="6.5" pathLength={1} className="art-draw" style={at(2)} />
      <circle cx="34" cy="79" r="2" stroke="none" className="art-fade fill-tide" style={at(2)} />
      <path d="M11 82h9" pathLength={1} className="art-draw" style={at(2)} />
    </Plate>
  );
}

/* ───────────── The lanes between keepers ───────────── */

/* The shared pen, for the pieces of a lane that cannot be a `Plate`. */
const pen = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/**
 * Dashes travelling along a level line of whatever length the lane has. The
 * canvas is longer than any lane on the page and anchored at the end the
 * dashes leave from, so the line keeps one unit to one pixel and the element
 * cuts it off.
 */
function Travel({ toward, order }: { toward: "right" | "left"; order: number }) {
  const right = toward === "right";
  return (
    <svg
      viewBox="0 0 640 24"
      preserveAspectRatio={right ? "xMinYMid slice" : "xMaxYMid slice"}
      {...pen}
      className="h-6 min-w-0 flex-1"
    >
      <g className="art-fade" style={step(order)}>
        <path
          d={right ? "M1 12h639" : "M639 12H0"}
          strokeDasharray="3 9"
          className="art-flow"
          style={loop({ dur: 6 })}
        />
      </g>
    </svg>
  );
}

function ArrowHead({ toward, order }: { toward: "right" | "left"; order: number }) {
  return (
    <svg viewBox="0 0 8 24" {...pen} className="h-6 w-2 flex-none">
      <path
        d={toward === "right" ? "M1 6.5l6 5.5-6 5.5" : "M7 6.5l-6 5.5 6 5.5"}
        pathLength={1}
        className="art-draw"
        style={step(order)}
      />
    </svg>
  );
}

/* What travels, written over the lane. The words are the page's own. */
function LaneLabel({ order, children }: { order: number; children: ReactNode }) {
  return (
    <span
      className="art-fade absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-center text-[0.8125rem] leading-[1.3] whitespace-nowrap text-fathom"
      style={step(order)}
    >
      {children}
    </span>
  );
}

/**
 * From you toward BitWill: a slip you have signed, and the way it goes. It is
 * the only thing drawn leaving the ring. Never the key. ("You sign the
 * transactions in advance on your own device"; "Pre-signed transactions are
 * encrypted, split and distributed across independent infrastructure".)
 *
 * The lanes repeat the captions under the drawings, so they are hidden from
 * assistive technology. Place one beside `HolderArt` and let it take the rest
 * of the row; hide it where the keepers stack and it would point at nothing.
 */
export function SignedLane({ index = 0, className }: { index?: number; className?: string }) {
  const order = place(index, 2.5);
  return (
    <div aria-hidden="true" className={cn("flex min-w-0 flex-1 items-center text-tide", className)}>
      <svg viewBox="0 0 26 24" {...pen} className="h-6 w-[1.625rem] flex-none">
        <rect
          x="1"
          y="3"
          width="24"
          height="18"
          rx="2"
          pathLength={1}
          className="art-draw"
          style={step(order)}
        />
        <path
          d="M5.5 14.5c1.5-5 3-5.5 3-3s-1.5 3-.5 3c1.5 0 1.5-2.5 3-2.5s.5 2.5 2 2.5s1.5-2 3-2s1.5 1.5 4.5 1"
          pathLength={1}
          className="art-draw"
          style={step(order)}
        />
      </svg>
      <div className="relative ml-2 flex min-w-0 flex-1 items-center">
        <LaneLabel order={order + 1}>
          Pre-signed
          <br />
          transactions
        </LaneLabel>
        <Travel toward="right" order={order + 1} />
        <ArrowHead toward="right" order={order + 1} />
      </div>
    </div>
  );
}

/**
 * From your own counsel toward Cryspar: copies, and only copies. ("Cryspar
 * coordinates with them and will keep copies in your member portal once it
 * opens.") It sits beside Cryspar's drawing and runs to the edge of its cell,
 * where counsel's drawing begins.
 */
export function CopiesLane({ index = 0, className }: { index?: number; className?: string }) {
  /* It leaves from counsel, the next keeper along, so it waits for that drawing. */
  const order = place(index + 1, 2.5);
  return (
    <div
      aria-hidden="true"
      className={cn("relative flex min-w-0 flex-1 items-center text-tide", className)}
    >
      <LaneLabel order={order}>Copies</LaneLabel>
      <ArrowHead toward="left" order={order} />
      <Travel toward="left" order={order} />
    </div>
  );
}
