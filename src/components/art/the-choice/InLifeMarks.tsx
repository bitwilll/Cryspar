import type { CSSProperties } from "react";
import type { ChoiceInLifeId } from "@/content/types";
import { Mark, loop, step } from "../primitives";

/*
 * plan: the sapling the site draws for the people you love, provided for,
 * its three leaves at seven tenths of their size about a foot at (24, 41),
 * as on /how-it-works.
 */
const LEAVES =
  "M24 31.2c-4.2-7-9.8-9.1-14-8.4c1.4 5.6 7 9.1 14 8.4zM24 25.6c3.5-6.3 8.4-8.4 12.6-7.7c-.7 4.9-6.3 8.4-12.6 7.7zM24 18.6c-3.5-3.5-3.5-8.4 0-12.6c3.5 4.2 3.5 9.1 0 12.6z";

/*
 * team: two rings of 10.5 whose centres are 11 apart, as the site draws a
 * conversation. They meet at (24, 15.06) and (24, 32.94).
 */
const MEETING = "M24 15.06A10.5 10.5 0 0 1 24 32.94A10.5 10.5 0 0 1 24 15.06Z";

/* documents: a sheet with a folded corner, standing in the round window the site draws for the portal. */
const SHEET = "M19 13.5h7l4 4V33.5H19z";

/**
 * One sign for each part of membership that is yours while you live, keyed
 * by the item's id in src/content/the-choice.ts. They speak the site's own
 * vocabulary, so a reader who has met them elsewhere knows them here. They
 * accompany the item's title, so they carry no label, and they stay cool,
 * with no dawn: they are what you have now.
 *
 * - A plan for the people you love: the sapling, the site's sign for the
 *   people you love, provided for.
 * - A team that knows your wishes: two rings that meet, the site's sign for
 *   a conversation: you and the people who look after your plan. The
 *   overlap is left empty: a dot there would read as an eye.
 * - Your documents, where they can be found: a sheet in the round window the
 *   site draws for the member portal, with the water's horizon behind it.
 *
 * Motion: the three draw one after another, across the row. Then one quiet
 * thing keeps moving in each: the leaves, the place where the rings meet,
 * and the light in the window, each breathing slowly.
 */
export function InLifeMark({
  id,
  index = 0,
  className,
}: {
  id: ChoiceInLifeId;
  /** The position of the item in its list, so the row draws in order. */
  index?: number;
  className?: string;
}) {
  /* Each mark starts two places after the one before it. */
  const place = (part: number) => index * 2 + part;
  const at = (part: number) => step(place(part));

  if (id === "plan") {
    return (
      <Mark className={className}>
        <path d="M10 41h28" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
        <path d="M24 41V18.6" pathLength={1} className="art-draw" style={at(0.5)} />
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 9 }), "--art-low": 0.55, "--art-high": 1 } as CSSProperties}
        >
          <path d={LEAVES} stroke="none" className="art-fade fill-haze" style={at(1.2)} />
        </g>
        <path d={LEAVES} pathLength={1} className="art-draw" style={at(1.2)} />
      </Mark>
    );
  }

  if (id === "team") {
    return (
      <Mark className={className}>
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 8 }), "--art-low": 0.4 } as CSSProperties}
        >
          <path d={MEETING} stroke="none" className="art-fade fill-sky/60" style={at(1.2)} />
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
          style={at(0.5)}
        />
      </Mark>
    );
  }

  /*
   * documents: the window's glass and frame, the water's horizon seen
   * through it on either side, and the sheet standing in it.
   */
  return (
    <Mark className={className}>
      <g
        className="art-breathe"
        style={{ ...loop({ dur: 10 }), "--art-low": 0.6, "--art-high": 1 } as CSSProperties}
      >
        <circle cx="24" cy="24" r="17" stroke="none" className="art-fade fill-white/70" style={at(0)} />
      </g>
      <circle cx="24" cy="24" r="17" pathLength={1} className="art-draw" style={at(0)} />
      <path d="M8.5 28H17M32 28H39.5" opacity="0.55" pathLength={1} className="art-draw" style={at(0.6)} />
      <path d={SHEET} stroke="none" className="art-fade fill-white/70" style={at(1)} />
      <path d={SHEET} pathLength={1} className="art-draw" style={at(1)} />
      <path
        d="M26 13.5v4h4M21.5 22h6M21.5 26h6M21.5 30h3.5"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(1.6)}
      />
    </Mark>
  );
}
