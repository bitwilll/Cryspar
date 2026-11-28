import { useId, type CSSProperties } from "react";
import { Plate, Sun, step } from "../primitives";
import { WaterLight } from "./WaterLight";

const CX = 140;
const HORIZON = 128;
const R = 108;
/** A to-do station's ring, and the room a line leaves around it. */
const RING = 3.75;
const CLEAR = RING + 0.75;

/** Two decimals, so the server and the browser write the same string. */
function n(value: number): string {
  return value.toFixed(2);
}

/**
 * Readiness as a meridian arc over the low sun: one station for each thing
 * to put in place, from horizon to horizon. The line is drawn as far as the
 * count has got; the rest of the arc and its stations stay faint.
 *
 * It repeats the "5 of 7 in place" figure beside it, so it carries no label.
 *
 * Lines stop short of a to-do ring instead of running under it, so the ring
 * stays open on any background.
 *
 * Motion: the horizon draws, then the line counts its way from station to
 * station, and the sun arrives last and breathes. After the page has opened
 * (`settled`), a newly ticked station draws at once instead of waiting its
 * turn.
 */
export function ReadinessArc({
  done,
  total,
  settled = false,
  className,
}: {
  /** How many are in place. */
  done: number;
  total: number;
  /** The opening has played: new parts arrive without the opening's stagger. */
  settled?: boolean;
  className?: string;
}) {
  const sky = useId();
  const last = Math.max(1, total - 1);
  const angleOf = (index: number) => Math.PI * (1 - index / last);
  const at = (angle: number) => ({ x: CX + R * Math.cos(angle), y: HORIZON - R * Math.sin(angle) });
  const stations = Array.from({ length: total }, (_, index) => at(angleOf(index)));

  // The whole arc, faint: one span between each pair of stations, kept clear of the to-do rings.
  const clear = CLEAR / R;
  const whole = stations
    .slice(1)
    .map((_, index) => {
      const from = at(angleOf(index) - (index >= done ? clear : 0));
      const to = at(angleOf(index + 1) + (index + 1 >= done ? clear : 0));
      return `M${n(from.x)} ${n(from.y)}A${R} ${R} 0 0 1 ${n(to.x)} ${n(to.y)}`;
    })
    .join("");

  // The horizon, broken where a to-do ring sits on it.
  const horizon = [
    `M6 ${HORIZON}`,
    done === 0 && total > 0 ? `H${CX - R - CLEAR}M${CX - R + CLEAR} ${HORIZON}` : "",
    done < total && total > 1 ? `H${CX + R - CLEAR}M${CX + R + CLEAR} ${HORIZON}` : "",
    "H274",
  ].join("");

  /** When station `index` (and the line reaching it) arrives. */
  const when = (index: number, dur: number): CSSProperties => {
    const timing: Record<string, string | number> = settled
      ? { "--art-wait": "0s" }
      : { "--art-i": 2 + index * 1.2 };
    return { ...timing, "--art-dur": `${dur}s` } as CSSProperties;
  };

  return (
    <Plate viewBox="0 0 280 160" className={className} play>
      <defs>
        <clipPath id={sky}>
          <rect x="0" y="0" width="280" height={HORIZON} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${sky})`}>
        <Sun cx={CX} cy={HORIZON} r={22} order={settled ? 0 : 8} />
      </g>

      {/* What the finished line will be. */}
      {whole ? (
        <path d={whole} opacity="0.3" pathLength={1} className="art-draw" style={step(1)} />
      ) : null}

      <path d={horizon} opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />

      {/* The line so far, one span per station reached. */}
      {stations.slice(1, done).map((station, index) => {
        const from = stations[index];
        return (
          <path
            key={index}
            d={`M${n(from.x)} ${n(from.y)}A${R} ${R} 0 0 1 ${n(station.x)} ${n(station.y)}`}
            pathLength={1}
            className="art-draw"
            style={when(index + 1, 0.4)}
          />
        );
      })}

      {stations.map((station, index) =>
        index < done ? (
          <circle
            key={`${index}-in-place`}
            cx={n(station.x)}
            cy={n(station.y)}
            r="4.5"
            stroke="none"
            className="art-rise fill-tide"
            style={when(index, 0.6)}
          />
        ) : (
          <circle
            key={`${index}-to-do`}
            cx={n(station.x)}
            cy={n(station.y)}
            r={RING}
            strokeOpacity="0.55"
            className="art-fade fill-white/70"
            style={settled ? when(0, 0.4) : step(2)}
          />
        ),
      )}

      <WaterLight cx={CX} top={HORIZON + 10} rows={2} spread={0.9} order={settled ? 0 : 6} />
    </Plate>
  );
}
