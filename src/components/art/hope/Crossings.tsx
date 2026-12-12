import type { CSSProperties } from "react";
import { Horizon, Onward, Plate, loop, step } from "../primitives";

/* The canvas is 600 x 170. The viaduct stands in still water at y = 118 and carries its deck at y = 64. */
const WATER = 118;
const DECK = 64;

/*
 * Piers 90 apart, from the near abutment at x = 12 to the last pier at
 * x = 552, each standing in the water and carrying the deck, with six arches
 * between them: one for each case in "Once impossible"
 * (`hope.onceImpossible.cases`), built left to right in date order. If the
 * list changes, change the arches with it. For five cases: piers 108 apart
 * (x = 12 + 108 i), arches of radius 48, the deck and the tops of the
 * abutment and the piers at y = 56, and the dashes "M560 56H592".
 */
const PIERS = [12, 102, 192, 282, 372, 462, 552];
const LAST = PIERS[PIERS.length - 1];

/* Each arch springs 6 units from its piers: a half circle of radius 39, its crown at y = 79. */
const SPRING = 6;
const RADIUS = 39;

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Once impossible: a viaduct over still water, one half-circle arch for each
 * crossing in the section, built left to right in date order. Between the
 * arches, piers stand from the water up to the deck, so the deck is carried
 * all the way across. Past the last pier the deck carries on in travelling
 * dashes: the way goes on.
 *
 * These crossings are settled history, so the drawing stays cool: no dawn.
 * The arches are not mirrored in the water, because an arch and its
 * reflection make a ring, and a row of rings reads as eyes or a chain. The
 * water carries only faint light.
 *
 * The cases beside the drawing say what each crossing was, so it carries no
 * label.
 *
 * Motion: the water and its light draw; the near abutment comes down to the
 * water; then the deck is drawn across as the arches rise one by one, each
 * pier rising out of the water with the arch that lands on it, and the deck
 * reaches the last pier as the last arch closes; the dashes come last.
 * Afterwards the light on the water breathes (one idea) and the dashes keep
 * travelling on (the other).
 */
export function Crossings({ className, play }: { className?: string; play?: boolean }) {
  return (
    <Plate viewBox="0 0 600 170" className={className} play={play}>
      <Horizon y={WATER} to={600} order={0} />

      {/* Light on the water, faint. */}
      <g
        className="art-breathe"
        style={{ ...loop({ dur: 9 }), "--art-low": 0.5 } as CSSProperties}
      >
        <path
          d="M40 134h44M150 142h60M262 132h40M372 144h56M474 134h44M548 146h30"
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={step(0.5)}
        />
      </g>

      {/* The near abutment, from the deck down to the water. */}
      <path
        d={`M${PIERS[0]} ${DECK}V${WATER}`}
        pathLength={1}
        className="art-draw"
        style={step(1, 0.5)}
      />

      {/*
       * The arches, each drawn from one pier up and over to the next, and the
       * pier it lands on, rising from the water to the deck in the same time.
       * A pier rises instead of hanging from the deck, which has not always
       * reached it yet.
       */}
      {PIERS.slice(0, -1).map((pier, index) => {
        const next = PIERS[index + 1];
        const timing = step(round(1.5 + index * 1.2), 0.8);
        return (
          <g key={pier}>
            <path
              d={`M${pier + SPRING} ${WATER}A${RADIUS} ${RADIUS} 0 0 1 ${next - SPRING} ${WATER}`}
              pathLength={1}
              className="art-draw"
              style={timing}
            />
            <path d={`M${next} ${WATER}V${DECK}`} pathLength={1} className="art-draw" style={timing} />
          </g>
        );
      })}

      {/* The deck, drawn across as the arches rise. */}
      <path
        d={`M${PIERS[0]} ${DECK}H${LAST}`}
        pathLength={1}
        className="art-draw"
        style={step(1.5, 1.6)}
      />

      {/*
       * Past the last pier, the way goes on. The dashes arrive as the deck
       * reaches the pier and fade in over half a second, so the whole arrival
       * ends at about 2.3 seconds.
       */}
      <g style={{ "--art-dur": "0.5s" } as CSSProperties}>
        <Onward d={`M${LAST + 8} ${DECK}H592`} order={14} />
      </g>
    </Plate>
  );
}
