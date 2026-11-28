import type { CSSProperties } from "react";
import { Plate, step } from "../primitives";

type Refill = { day: string; levelBefore: number; levelAfter: number };

const DAY = 86_400_000;
const LEFT = 8;
/** Where the line ends, at the level now. */
const RIGHT = 262;
/** Where the two level lines end, and their labels begin. */
const EDGE = 274;
const TOP = 12;
const BOTTOM = 80;
const AXIS = 102;

function n(value: number): string {
  return value.toFixed(1);
}

/**
 * The nitrogen level over the refill log: it falls a little each day, and a
 * refill brings it straight back up. Drawn from the log's own figures, and
 * ended at the level now. A schematic of a rhythm, not a live reading: the
 * slope between refills is simply a straight line between the logged values.
 *
 * The scale is cut off below the lowest level in the log, so both of its ends
 * are labelled: without the lower figure the falls would read as far deeper
 * than they are.
 *
 * Motion: the line draws itself from the oldest refill to today, and the dot
 * for the level now settles at its end. It does not loop.
 */
export function RefillRhythm({
  log,
  now,
  className,
}: {
  log: Refill[];
  /** The level now, in percent. */
  now: number;
  className?: string;
}) {
  const entries = [...log].sort((a, b) => a.day.localeCompare(b.day));
  if (entries.length === 0) return null;

  const start = Date.parse(`${entries[0].day}T00:00:00Z`);
  const days = entries.map((entry) => (Date.parse(`${entry.day}T00:00:00Z`) - start) / DAY);

  // How fast the level falls between refills, in points a day.
  const falls = entries
    .slice(1)
    .map((entry, index) => (entries[index].levelAfter - entry.levelBefore) / (days[index + 1] - days[index]))
    .filter((fall) => Number.isFinite(fall) && fall > 0);
  const fall = falls.length > 0 ? falls.reduce((sum, value) => sum + value, 0) / falls.length : 1;

  const lastEntry = entries[entries.length - 1];
  const lastDay = days[days.length - 1];
  const sinceLast = Math.max(0, (lastEntry.levelAfter - now) / fall);
  const lead = Math.max(3, (lastDay + sinceLast) * 0.07);

  const high = Math.max(...entries.map((entry) => entry.levelAfter), now);
  const low = Math.min(...entries.map((entry) => entry.levelBefore), now);
  if (high <= low) return null;
  const xOf = (day: number) => LEFT + ((day + lead) / (lead + lastDay + sinceLast)) * (RIGHT - LEFT);
  const yOf = (level: number) => TOP + ((high - level) / (high - low)) * (BOTTOM - TOP);

  const teeth = entries
    .map((entry, index) => {
      const x = n(xOf(days[index]));
      const reach = index === 0 ? `M${x} ${n(yOf(entry.levelBefore))}` : `L${x} ${n(yOf(entry.levelBefore))}`;
      return `${reach}V${n(yOf(entry.levelAfter))}`;
    })
    .join("");
  const end = { x: xOf(lastDay + sinceLast), y: yOf(now) };

  return (
    <Plate
      viewBox="0 0 320 110"
      className={className}
      label={`The nitrogen level before and after each of the last ${entries.length} refills, between ${low}% and ${high}%, ending at the level now, ${now}%.`}
    >
      {/* The level a refill returns to, the lowest level in the log, and the days along the bottom. */}
      <path
        d={`M${LEFT} ${TOP}H${EDGE}M${LEFT} ${BOTTOM}H${EDGE}`}
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <line x1={LEFT} x2={EDGE} y1={AXIS} y2={AXIS} opacity="0.3" pathLength={1} className="art-draw" style={step(0)} />
      <g opacity="0.55">
        {days.map((day) => (
          <line
            key={day}
            x1={n(xOf(day))}
            x2={n(xOf(day))}
            y1={AXIS - 6}
            y2={AXIS}
            pathLength={1}
            className="art-draw"
            style={step(1)}
          />
        ))}
      </g>

      {/* The fall that led into the first refill in the log. */}
      <path
        d={`M${n(xOf(-lead))} ${n(yOf(Math.min(high, entries[0].levelBefore + fall * lead)))}L${n(xOf(0))} ${n(yOf(entries[0].levelBefore))}`}
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />

      <path
        d={`${teeth}L${n(end.x)} ${n(end.y)}`}
        pathLength={1}
        className="art-draw"
        style={{ ...step(2), "--art-dur": "1.6s" } as CSSProperties}
      />

      <circle
        cx={n(end.x)}
        cy={n(end.y)}
        r="4.5"
        stroke="none"
        className="art-rise fill-tide"
        style={step(12)}
      />

      {/* Both ends of the scale, named at the ends of their lines. */}
      <g stroke="none" fontSize="11" className="art-fade fill-fathom" style={step(2)}>
        <text x={EDGE + 8} y={TOP + 4}>
          {high}%
        </text>
        <text x={EDGE + 8} y={BOTTOM + 4}>
          {low}%
        </text>
      </g>
    </Plate>
  );
}
