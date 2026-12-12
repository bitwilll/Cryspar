import { cn } from "@/lib/cn";
import { Marker, Onward, Plate, step, yearScale } from "../primitives";

/* The canvas is 600 x 150. The line runs level at y = 96; the sky is everything above it. */
const WIDTH = 600;
const LINE = 96;

/* One true scale for the whole line, 8 units a year: 1960 at x = 36, 2027 at x = 572. */
const x = yearScale({ from: 1960, to: 2027, x0: 36, x1: 572 });
const START = x(1960);

/* Today, where the dated line ends: x = 571.6, marked by a small solid dot. */
const TODAY = x(2026.95);
const NOW_R = 3;
const NOW_ORDER = 12.5;

const DECADES = [1970, 1980, 1990, 2000, 2010, 2020];

type Numeral = "above" | "below" | "above-when-wide";

/*
 * One mark for each moment in `hope.lineage.moments` (src/content/hope.ts),
 * oldest first, each arriving as the line reaches it. The drawing must show
 * exactly the dated moments, so if the list changes, change these with it.
 *
 * The year numerals sit above the line, except 2025, which sits below so that
 * it never meets "Today". 2015 comes only six years after 2009, so on a plate
 * narrower than 32rem, where the two would touch, 2015 sits below the line
 * too, with room to spare.
 */
const MOMENTS: ReadonlyArray<{ year: number; order: number; numeral: Numeral }> = [
  { year: 1967, order: 2.1, numeral: "above" },
  { year: 1985, order: 5.1, numeral: "above" },
  { year: 2009, order: 9, numeral: "above" },
  { year: 2015, order: 10, numeral: "above-when-wide" },
  { year: 2025, order: 11.5, numeral: "below" },
];

/* Above: the numeral's foot just clear of the rings. Below: just under the decade ticks. */
const PLACE: Record<Numeral, string> = {
  above: "bottom-[56%]",
  below: "top-[72%]",
  "above-when-wide": "top-[72%] @lg:top-auto @lg:bottom-[56%]",
};

const percent = (units: number) => `${Math.round((units / WIDTH) * 10000) / 100}%`;

/**
 * A choice people have made since 1967: one long horizon from 1960 to today,
 * on a true linear year scale, with a marker post for each dated moment in
 * the section. The line ends at today, marked plainly by a small solid dot: a
 * timeline is a data graphic, so it carries no dawn, and no dated series ends
 * in the light. Past today the line runs on in travelling dashes, out of the
 * frame: the learning goes on. Before 1960 the horizon goes on, faint.
 *
 * It carries information, so it takes a label and is announced as one image.
 * The year numerals are HTML laid over the drawing, so they stay readable at
 * any width, and hidden from assistive technology, which reads the label.
 *
 * Used on the home page and on /hope ("A choice people have made since
 * 1967").
 *
 * Motion: the line draws from 1960 to today; each post rises with its year as
 * the line reaches it; today's dot arrives last. Afterwards only the dashes
 * past today keep travelling.
 */
export function Lineage({
  label,
  className,
  play,
}: {
  /** Says what the timeline shows: every moment and its year. */
  label: string;
  className?: string;
  /** Play the arrival when the page opens. For drawings above the fold only. */
  play?: boolean;
}) {
  return (
    // `play` is set here, not on the Plate, so the numerals arrive with their marks.
    <div
      role="img"
      aria-label={label}
      data-art={play ? "play" : undefined}
      className={cn("@container relative w-full", className)}
    >
      <Plate viewBox={`0 0 ${WIDTH} 150`}>
        {/* The line, from 1960 to today. */}
        <path
          d={`M${START} ${LINE}H${TODAY}`}
          pathLength={1}
          className="art-draw"
          style={step(0, 1.6)}
        />
        {/* Before 1960 the horizon goes on, faint. */}
        <path d={`M0 ${LINE}H${START}`} opacity="0.3" />
        {/* Past today the line is still being drawn, out of the frame. */}
        <Onward d={`M${Math.ceil(TODAY + NOW_R + 4)} ${LINE}H${WIDTH}`} order={NOW_ORDER} />

        {/* A tick under each decade. */}
        <path
          d={DECADES.map((year) => `M${x(year)} ${LINE}v5`).join("")}
          opacity="0.3"
          className="art-fade"
          style={step(0.5)}
        />

        {MOMENTS.map(({ year, order }) => (
          <Marker key={year} x={x(year)} y={LINE} h={22} r={3.2} order={order} />
        ))}

        {/* Today: a small solid dot where the dated line ends, about 15 units past the 2025 post. It comes last. */}
        <circle
          cx={TODAY}
          cy={LINE}
          r={NOW_R}
          stroke="none"
          className="art-fade fill-tide"
          style={step(NOW_ORDER, 1)}
        />
      </Plate>

      {MOMENTS.map(({ year, order, numeral }) => (
        <p
          key={year}
          aria-hidden="true"
          className={cn(
            "type-label tabular art-fade absolute -translate-x-1/2 whitespace-nowrap text-fathom",
            PLACE[numeral],
          )}
          style={{ left: percent(x(year)), ...step(order, 0.9) }}
        >
          {year}
        </p>
      ))}
      <p
        aria-hidden="true"
        className="type-label art-fade absolute right-0 bottom-[56%] whitespace-nowrap text-fathom"
        style={step(NOW_ORDER, 1)}
      >
        Today
      </p>
    </div>
  );
}
