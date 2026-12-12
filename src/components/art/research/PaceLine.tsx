import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";
import { PACE, paceArc, paceX } from "./pace";

/** Where each mark sits in the arrival, so labels laid over the drawing can keep time with it. */
export function paceOrder(index: number): number {
  return 3.5 + index * 0.45;
}

/**
 * The pace of gene-editing medicine, drawn to scale: one baseline of years,
 * a mark for each dated step, and an arc over the span from discovery to the
 * first licensed medicine, washed underneath like a crossing already made.
 * The newest step is marked like the others: a timeline is a data graphic,
 * so it carries no dawn. Past it the line runs on in travelling dashes, out
 * of the frame and toward no drawn end: the work continues, and nothing on
 * the line pictures where it leads.
 *
 * The scale is linear, so the gaps between marks are true gaps in time. The
 * list beside the drawing says everything it shows, so it carries no label.
 *
 * Motion: the baseline draws from the first year to the last, the year ticks
 * and the arc follow, the marks settle in order of their years, and the
 * dashes keep travelling outward.
 */
export function PaceLine({
  years,
  span,
  className,
}: {
  /** The years that carry a step, oldest first. */
  years: number[];
  /** The two years the arc spans, if any. */
  span?: [number, number];
  className?: string;
}) {
  if (years.length === 0) return null;

  const scale = { first: years[0], last: years[years.length - 1] };
  const x = (year: number) => paceX(year, scale);
  const latest = x(scale.last);
  const arc = span ? paceArc(x(span[0]), x(span[1])) : null;
  const ticks = Array.from({ length: scale.last - scale.first + 1 }, (_, index) => x(scale.first + index));

  return (
    <Plate viewBox={`0 0 ${PACE.width} ${PACE.height}`} className={className}>
      {arc ? (
        <path d={`${arc}Z`} stroke="none" className="art-fade fill-haze" style={step(3)} />
      ) : null}

      <path
        d={`M${x(scale.first)} ${PACE.base}H${latest}`}
        pathLength={1}
        className="art-draw"
        style={{ ...step(0), "--art-dur": "1.8s" } as CSSProperties}
      />
      <path
        d={ticks.map((tick) => `M${tick} ${PACE.base + 4}v5`).join("")}
        opacity="0.3"
        className="art-fade"
        style={step(1)}
      />

      {arc ? (
        <path
          d={arc}
          pathLength={1}
          className="art-draw"
          style={{ ...step(2), "--art-dur": "1.6s" } as CSSProperties}
        />
      ) : null}

      {/* One mark for each dated step, the newest included, settling in order of its year. */}
      {years.map((year, index) => (
        <circle
          key={year}
          cx={x(year)}
          cy={PACE.base}
          r="4.5"
          className="art-rise fill-haze"
          style={step(paceOrder(index))}
        />
      ))}

      {/* The line runs on past the newest step, out of the frame. */}
      <g opacity="0.55" className="art-fade" style={step(paceOrder(years.length - 1))}>
        <path
          d={`M${latest + 10} ${PACE.base}H${PACE.end}`}
          strokeDasharray="3 9"
          className="art-flow"
          style={loop({ dur: 5 })}
        />
      </g>
    </Plate>
  );
}
