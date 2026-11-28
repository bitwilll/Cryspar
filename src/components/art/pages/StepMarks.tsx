import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

/**
 * The three steps of a consultation, one sign each: a note with a few lines
 * on it, two rings that meet, and one path that divides into two equal ends.
 * They accompany the step's own words, so they carry no label.
 *
 * Motion: the three draw one after another, down the list. Then one part of
 * each keeps breathing: the line still being written, the place where the two
 * rings overlap, and the point where the path divides.
 */
export function StepMark({
  index,
  className,
  play,
}: {
  /** 0, 1 or 2: the position of the step in the list. */
  index: number;
  className?: string;
  play?: boolean;
}) {
  /* Each mark starts three places after the one above, so the list draws in order. */
  const at = (part: number) => step(index * 3 + part);

  if (index === 0) {
    /* A few lines on a sheet. */
    return (
      <Mark className={className} play={play}>
        <path d="M13 6.5h15l8 8v27H13z" pathLength={1} className="art-draw" style={at(0)} />
        <path d="M28 6.5v8h8" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
        <path d="M18.5 23h12M18.5 29h12" pathLength={1} className="art-draw" style={at(2)} />
        <g
          className="art-breathe"
          style={{ ...loop({ dur: 6 }), "--art-low": 0.3 } as CSSProperties}
        >
          <path d="M18.5 35h6.5" pathLength={1} className="art-draw" style={at(3)} />
        </g>
      </Mark>
    );
  }

  if (index === 1) {
    /* Two rings that meet; the light is where they overlap. */
    return (
      <Mark className={className} play={play}>
        <g className="art-breathe" style={loop({ dur: 8, delay: -2 })}>
          <path
            d="M24 14.78a11 11 0 0 1 0 18.44a11 11 0 0 1 0-18.44z"
            stroke="none"
            className="art-fade fill-dawn"
            style={at(3)}
          />
        </g>
        <circle cx="18" cy="24" r="11" pathLength={1} className="art-draw" style={at(0)} />
        <circle cx="30" cy="24" r="11" pathLength={1} className="art-draw" style={at(1)} />
      </Mark>
    );
  }

  /* One path that divides into two ends of the same weight. */
  return (
    <Mark className={className} play={play}>
      <g className="art-breathe" style={loop({ dur: 8, delay: -4 })}>
        <circle cx="16" cy="24" r="4" stroke="none" className="art-fade fill-dawn" style={at(3)} />
      </g>
      <path d="M3 24h9" pathLength={1} className="art-draw" style={at(0)} />
      <circle cx="16" cy="24" r="4" pathLength={1} className="art-draw" style={at(0)} />
      <path d="M20 24c7 0 6-11 13-11h5" pathLength={1} className="art-draw" style={at(1)} />
      <path d="M20 24c7 0 6 11 13 11h5" pathLength={1} className="art-draw" style={at(1)} />
      <circle cx="41" cy="13" r="3" pathLength={1} className="art-draw" style={at(2)} />
      <circle cx="41" cy="35" r="3" pathLength={1} className="art-draw" style={at(2)} />
    </Mark>
  );
}
