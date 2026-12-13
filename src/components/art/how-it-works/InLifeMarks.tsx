import type { CSSProperties } from "react";
import { Mark, Marker, loop, step } from "../primitives";

/* consultation: two rings of 10.5 whose centres are 11 apart meet at (24, 15.06) and (24, 32.94). */
const MEETING = "M24 15.06A10.5 10.5 0 0 1 24 32.94A10.5 10.5 0 0 1 24 15.06Z";

/* agreement: the sheet with a folded corner, as in the portal's signs. */
const SHEET = "M15 6h12l8 8v26a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z";

/*
 * legacy: the sapling as on /hope and /membership, its three leaves drawn at
 * seven tenths of their size about a foot at (24, 41).
 */
const LEAVES =
  "M24 31.2c-4.2-7-9.8-9.1-14-8.4c1.4 5.6 7 9.1 14 8.4zM24 25.6c3.5-6.3 8.4-8.4 12.6-7.7c-.7 4.9-6.3 8.4-12.6 7.7zM24 18.6c-3.5-3.5-3.5-8.4 0-12.6c3.5 4.2 3.5 9.1 0 12.6z";

/* wishes: the letter, standing in its open envelope; it stops at the envelope's top edge. */
const LETTER = "M13 24V10.5a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2V24";

/*
 * annual-review: the year coming round, a ring of 13 about the centre from
 * 230° to 170°, and the arrowhead at its end, pointing the way it turns.
 */
const YEAR = "M15.64 14.04A13 13 0 1 1 11.2 26.26";
const YEAR_HEAD = "M9.3 30.34L11.2 26.26L14.38 29.44";

/**
 * One sign for each step you take in life, matched to the step ids in
 * src/content/how-it-works.ts. They accompany each step's own words, so they
 * carry no label. They stay cool, with no dawn: the opening drawing and the
 * closing carry the light.
 *
 * - consultation: two rings that meet, as the site draws a conversation.
 *   Where they overlap is a quiet wash, and it breathes.
 * - review: the world, a meridian and the equator: your home, your travel
 *   and the law in each place, reviewed with you. No point is marked on it,
 *   so it reads as the whole world, not one place.
 * - agreement: a sheet, signed at the foot.
 * - legacy: the sapling the site draws for the people you love, provided for.
 * - wishes: a letter standing in its open envelope, in your own words.
 * - standby: a marker post set in still water, held ready, with a ripple
 *   that keeps widening from its foot: a signal that would reach the team.
 * - annual-review: the year coming round, around a tick: brought up to date.
 *
 * Motion: each draws itself in a few parts. `index` is the row's place in
 * the list, so the list draws in order. Afterwards one thing keeps moving in
 * three of them, slowly: the place where the rings meet, the signal, and the
 * turning year. The rest stay still: what is in place does not need to move.
 * An id with no sign draws nothing.
 */
export function InLifeMark({
  id,
  index = 0,
  className,
}: {
  /** A step id from howItWorks.inLife.steps. */
  id: string;
  /** The row's place in the list, so each sign starts a little after the one above it. */
  index?: number;
  className?: string;
}) {
  const at = (part: number) => step(index * 1.5 + part);

  if (id === "consultation") {
    return (
      <Mark className={className}>
        <g className="art-breathe" style={{ ...loop({ dur: 8 }), "--art-low": 0.4 } as CSSProperties}>
          <path d={MEETING} stroke="none" className="art-fade fill-sky/60" style={at(1.4)} />
        </g>
        <circle
          cx="18.5"
          cy="24"
          r="10.5"
          transform="rotate(-90 18.5 24)"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <circle
          cx="29.5"
          cy="24"
          r="10.5"
          transform="rotate(90 29.5 24)"
          pathLength={1}
          className="art-draw"
          style={at(0.6)}
        />
      </Mark>
    );
  }

  if (id === "review") {
    return (
      <Mark className={className}>
        <circle
          cx="24"
          cy="24"
          r="15.5"
          transform="rotate(-90 24 24)"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <ellipse
          cx="24"
          cy="24"
          rx="7"
          ry="15.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.7)}
        />
        <path d="M8.5 24h31" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
      </Mark>
    );
  }

  if (id === "agreement") {
    return (
      <Mark className={className}>
        <path d={SHEET} stroke="none" className="art-fade fill-white/70" style={at(0)} />
        <path d={SHEET} pathLength={1} className="art-draw" style={at(0)} />
        <path d="M27 6v8h8" opacity="0.55" pathLength={1} className="art-draw" style={at(0.8)} />
        <path
          d="M17.5 17h9M17.5 22h13"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.1)}
        />
        <path d="M17.5 37.5h13" opacity="0.3" pathLength={1} className="art-draw" style={at(1.4)} />
        {/* The signature, last. */}
        <path
          d="M18 34c1.4-3.6 2.8-4 3.4-.8c.5 2.6 1.6 2.6 2.6.2c1-2.4 2-2.6 2.8-.3c.6 1.6 1.6 1.7 3.2.2"
          pathLength={1}
          className="art-draw"
          style={at(1.9)}
        />
      </Mark>
    );
  }

  if (id === "legacy") {
    return (
      <Mark className={className}>
        <path d="M10 41h28" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        <path d="M24 41V18.6" pathLength={1} className="art-draw" style={at(0.5)} />
        <path d={LEAVES} stroke="none" className="art-fade fill-haze" style={at(1.5)} />
        <path d={LEAVES} pathLength={1} className="art-draw" style={at(1.5)} />
      </Mark>
    );
  }

  if (id === "wishes") {
    return (
      <Mark className={className}>
        <path d={LETTER} stroke="none" className="art-fade fill-white/70" style={at(0.6)} />
        <path d={LETTER} pathLength={1} className="art-draw" style={at(0.6)} />
        <path
          d="M17.5 14h13M17.5 19h9"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(1.3)}
        />
        {/* The envelope in front, its open flap folded down inside it. */}
        <rect
          x="7.5"
          y="24"
          width="33"
          height="17"
          rx="2"
          stroke="none"
          className="art-fade fill-white/70"
          style={at(0)}
        />
        <rect x="7.5" y="24" width="33" height="17" rx="2" pathLength={1} className="art-draw" style={at(0)} />
        <path
          d="M8.3 24.8L24 35.2l15.7-10.4"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0.8)}
        />
      </Mark>
    );
  }

  if (id === "standby") {
    return (
      <Mark className={className}>
        {/* The signal: a ripple that keeps widening from the post's foot, and fades. */}
        <ellipse
          cx="24"
          cy="34"
          rx="16"
          ry="4.6"
          className="art-ripple"
          style={{ ...loop({ dur: 7 }), "--art-rest": 0.45 } as CSSProperties}
        />
        <ellipse
          cx="24"
          cy="34"
          rx="8.5"
          ry="2.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={at(0)}
        />
        <Marker x={24} y={34} h={21} r={3.6} order={index * 1.5 + 0.8} />
      </Mark>
    );
  }

  if (id === "annual-review") {
    return (
      <Mark className={className}>
        {/* The full ring, unseen, centres the slow turn on the middle of the sign. */}
        <g className="art-turn" style={loop({ dur: 90 })}>
          <circle cx="24" cy="24" r="13" stroke="none" />
          <path d={YEAR} pathLength={1} className="art-draw" style={at(0)} />
          <path d={YEAR_HEAD} pathLength={1} className="art-draw" style={at(1.2)} />
        </g>
        <path d="M18.5 24.5l3.8 3.8l7.2-8" pathLength={1} className="art-draw" style={at(1.6)} />
      </Mark>
    );
  }

  return null;
}
