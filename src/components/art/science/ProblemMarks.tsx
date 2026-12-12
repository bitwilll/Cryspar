import type { CSSProperties } from "react";
import { Mark, Sun, loop, step } from "../primitives";

/**
 * One sign for each of the four open problems on the science page, in the
 * order they appear in src/content/science.ts (frontier.problems). They
 * accompany each problem's title, so they are decorative and carry no label.
 *
 * Each shows work in progress, never the thing achieved: one part of every
 * mark is still being drawn, in dashes, and its one loop moves forward.
 * Nothing in them breaks, drains or counts down.
 */
export function ProblemMark({ index, className }: { index: number; className?: string }) {
  if (index === 0) {
    /*
     * Rewarming at human scale: warmth at the centre of a far larger outline,
     * only dashed in. One looping idea, the warmth: its halo breathes, and
     * rings of it keep travelling outward, each reaching the outline as it
     * fades. The work reaching further.
     */
    return (
      <Mark className={className}>
        <circle
          cx="24"
          cy="24"
          r="19"
          opacity="0.3"
          strokeDasharray="2.5 4.5"
          className="art-fade"
          style={step(0)}
        />
        {[0, 1].map((ring) => (
          <circle
            key={ring}
            cx="24"
            cy="24"
            r="14"
            className="art-ripple"
            style={
              {
                ...loop({ dur: 6, delay: -ring * 3 }),
                "--art-rest": 0,
                "--art-high": 0.55,
              } as CSSProperties
            }
          />
        ))}
        <Sun cx={24} cy={24} r={4.5} halo={1.5} order={1} edge />
      </Mark>
    );
  }

  if (index === 1) {
    /*
     * Gentler chemistry: a vessel with the solution in it. The dots keep
     * travelling along the vessel, the way perfusion carries a solution
     * through the body's own blood vessels, and the way the search for gentler
     * mixtures is moving.
     */
    return (
      <Mark className={className}>
        <path
          d="M2 24C17 24 19 11 46 11"
          pathLength={1}
          className="art-draw"
          style={step(0)}
        />
        <path
          d="M2 38C17 38 19 25 46 25"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
        <g className="art-fade" opacity="0.55" style={step(3)}>
          <path
            d="M2 31C17 31 19 18 46 18"
            strokeWidth="3.2"
            strokeDasharray="0 8"
            className="art-flow"
            style={loop({ dur: 9 })}
          />
        </g>
      </Mark>
    );
  }

  if (index === 2) {
    /*
     * Repair at the scale of cells: a cell, most of its outline whole, the
     * rest still being drawn in. Short dashes keep travelling along the gap,
     * stitch by stitch, from top to bottom.
     */
    return (
      <Mark className={className}>
        <path
          d="M34.93 10.98A17 17 0 1 0 34.93 37.02"
          pathLength={1}
          className="art-draw"
          style={step(0)}
        />
        <circle
          cx="22"
          cy="24"
          r="5.5"
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(1)}
        />
        <g className="art-fade" style={step(3)}>
          <path
            d="M34.93 10.98A17 17 0 0 1 34.93 37.02"
            strokeDasharray="2 4"
            className="art-flow"
            style={loop({ dur: 6 })}
          />
        </g>
      </Mark>
    );
  }

  /*
   * Knowing what preservation keeps: a lens over a small piece of wiring. Two
   * connections are traced; the next is still being followed, its dashes
   * moving on from one point to the next.
   */
  return (
    <Mark className={className}>
      <circle cx="21" cy="21" r="14" pathLength={1} className="art-draw" style={step(0)} />
      <path d="M30.9 30.9L42 42" pathLength={1} className="art-draw" style={step(1)} />
      <path
        d="M14 23L20 14L27 20"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(2)}
      />
      <g className="art-fade" opacity="0.55" style={step(4)}>
        <path
          d="M27 20L21 28L14 23"
          strokeDasharray="2 4"
          className="art-flow"
          style={loop({ dur: 7 })}
        />
      </g>
      <g stroke="none" fill="currentColor" className="art-fade" style={step(3)}>
        <circle cx="14" cy="23" r="1.7" />
        <circle cx="20" cy="14" r="1.7" />
        <circle cx="27" cy="20" r="1.7" />
      </g>
      <circle
        cx="21"
        cy="28"
        r="1.7"
        stroke="none"
        fill="currentColor"
        opacity="0.45"
        className="art-fade"
        style={step(4)}
      />
    </Mark>
  );
}
