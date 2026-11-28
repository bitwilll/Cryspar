import { formatDay } from "@/lib/format";
import { addDays } from "@/lib/portal/dates";
import type { TemperatureTrace } from "@/lib/portal/sample";

/*
 * The vault’s temperature chart: plain SVG from fixed sample data, so it
 * renders on the server and looks the same on every visit. The vessel and the
 * refill drawings live with the other illustrations, in components/art/portal.
 */

/** −195.8 with a real minus sign and one decimal. */
function formatTenths(celsius: number): string {
  const text = Math.abs(celsius).toFixed(1);
  return celsius < 0 ? `−${text}` : text;
}

/* ───────────── Temperature trace ───────────── */

const W = 300;
const H = 100;

export function TemperatureTraceChart({ trace }: { trace: TemperatureTrace }) {
  const [top, middle, bottom] = trace.axisC;
  const readings = trace.readingsC;
  const lastDay = addDays(trace.firstDay, readings.length - 1);
  const yOf = (celsius: number) => ((top - celsius) / (top - bottom)) * H;
  const xOf = (index: number) => (index / (readings.length - 1)) * W;
  const points = readings.map((celsius, index) => `${xOf(index).toFixed(2)},${yOf(celsius).toFixed(2)}`);
  const last = readings[readings.length - 1];
  const warmest = Math.max(...readings);
  const coldest = Math.min(...readings);

  const label = `Daily vault temperature from ${formatDay(trace.firstDay)} to ${formatDay(lastDay)}. Every reading lay between ${formatTenths(coldest)} and ${formatTenths(warmest)} °C.`;

  return (
    <figure className="m-0">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 sm:gap-x-4">
        {/* The axis: three values, warmest at the top. */}
        <div aria-hidden="true" className="type-label tabular relative w-[3.25rem] text-right text-fathom">
          {[top, middle, bottom].map((value, index) => (
            <span
              key={value}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${index * 50}%` }}
            >
              {formatTenths(value)}
            </span>
          ))}
        </div>

        <div className="relative h-44 sm:h-56">
          <svg
            role="img"
            aria-label={label}
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {[0, H / 2, H].map((y) => (
              <line
                key={y}
                x1="0"
                x2={W}
                y1={y}
                y2={y}
                stroke="var(--color-abyss)"
                strokeOpacity={y === H / 2 ? 0.18 : 0.1}
                strokeDasharray={y === H / 2 ? undefined : "2 3"}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <polyline
              points={points.join(" ")}
              fill="none"
              stroke="var(--color-tide)"
              strokeWidth="1.75"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* The latest reading, drawn in HTML so it stays round when the chart stretches. */}
          <span
            aria-hidden="true"
            className="absolute size-2.5 -translate-1/2 rounded-full border-2 border-white bg-tide"
            style={{ left: "100%", top: `${(yOf(last) / H) * 100}%` }}
          />
        </div>

        <div aria-hidden="true" />
        <div aria-hidden="true" className="type-label mt-3 flex justify-between gap-4 text-fathom">
          <span>{formatDay(trace.firstDay)}</span>
          <span className="text-right">{formatDay(lastDay)}</span>
        </div>
      </div>
      <figcaption className="type-small mt-5 text-fathom">
        Readings once a day, in °C. The line moves by tenths of a degree as the air pressure
        changes; the latest reading was {formatTenths(last)} °C.
      </figcaption>
    </figure>
  );
}
