import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";
import { arrive } from "./timing";

/**
 * "One quiet place for all of it": the four things the portal holds, set side
 * by side under one arc. From the left: readiness (steps), the place in the
 * vault (a storage vessel), documents (a sheet) and the legacy plan (one
 * point that branches to two), in the order the paragraph above it names
 * them. It repeats that paragraph and carries no label.
 *
 * The canvas is 400 wide and the ground is its bottom edge, y = 149. The four
 * things stand 64 apart, centred on x = 200, and all rise to y = 104.
 *
 * Motion: the ground draws and the arc rises from both ends, the four things
 * follow from left to right, their washes settle in, and a light arrives where
 * the arc meets and keeps breathing.
 * Nothing else moves: it is a quiet place.
 */

/* The vessel's body: a neck, shoulders, and a rounded base on the ground. */
const VESSEL =
  "M163.5 104v7c0 5.5-10.5 5-10.5 13v20a5 5 0 0 0 5 5h20a5 5 0 0 0 5-5v-20c0-8-10.5-7.5-10.5-13v-7";

export function KeptTogether({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 44 400 106" className={className}>
      <path d="M6 149h388" opacity="0.3" pathLength={1} className="art-draw" style={step(0)} />

      {/*
       * One arc over everything: chord 320, rise 92. Its two halves rise from
       * the ground and stop at the light, so nothing shows through it.
       */}
      <path
        d="M40 149A185.1 185.1 0 0 1 194.5 57.08M360 149A185.1 185.1 0 0 0 205.5 57.08"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={{ ...step(1), "--art-dur": "1.8s" } as CSSProperties}
      />

      {/* Readiness: steps, each one in place. */}
      <path
        d="M83 149V134H97V119H111V104H125V149z"
        pathLength={1}
        className="art-draw"
        style={arrive(2, 1.1)}
      />

      {/* The place in the vault: a storage vessel, closed, and the level kept inside it. */}
      <path
        d={`${VESSEL}z`}
        stroke="none"
        className="art-fade fill-white/70"
        style={arrive(13, 0.8)}
      />
      <path d={VESSEL} pathLength={1} className="art-draw" style={arrive(4, 1.1)} />
      <path
        d="M161 104h14M153 129h30"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(5)}
      />

      {/* Documents: a sheet with its corner turned. */}
      <path
        d="M216 149V104h21l11 11v34z"
        stroke="none"
        className="art-fade fill-white/70"
        style={arrive(13, 0.8)}
      />
      <path
        d="M216 149V104h21l11 11v34z"
        pathLength={1}
        className="art-draw"
        style={arrive(6, 1.1)}
      />
      <path
        d="M237 104v11h11M222 127h20M222 137h13"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(7)}
      />

      {/* The legacy plan: one point that provides for two. */}
      <circle cx="296" cy="109" r="5" pathLength={1} className="art-draw" style={arrive(8, 1.1)} />
      <path
        d="M296 114v12M281 139V126h30v13"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={arrive(8, 1.1)}
      />
      <circle cx="281" cy="144" r="5" pathLength={1} className="art-draw" style={arrive(9, 1.1)} />
      <circle cx="311" cy="144" r="5" pathLength={1} className="art-draw" style={arrive(9, 1.1)} />

      {/* A light kept on, at the top of the arc. */}
      <g className="art-breathe" style={{ ...loop({ dur: 9 }), "--art-low": 0.5 } as CSSProperties}>
        <circle
          cx="200"
          cy="57"
          r="5.5"
          stroke="none"
          className="art-rise fill-dawn"
          style={arrive(12, 0.9)}
        />
      </g>
      <circle
        cx="200"
        cy="57"
        r="5.5"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={arrive(12, 0.9)}
      />
    </Plate>
  );
}
