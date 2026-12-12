import { hope } from "@/content";
import { cn } from "@/lib/cn";
import { Onward, Plate, step, yearScale } from "../primitives";

/* The canvas is 480 x 220: three tracks, then the year axis. */
const WIDTH = 480;

/* One true, linear time scale for all three tracks, 2008 to 2027: 21 units a year. */
const SCALE = { from: 2008, to: 2027, x0: 28, x1: 427 };
const x = yearScale(SCALE);

/* The tracks, top to bottom in the order of the fields: y = 52, 108 and 164. */
const FIRST_TRACK = 52;
const TRACK_GAP = 56;

/* Every line runs on to the same x, past the end of the axis. */
const ONWARD_END = 468;

const AXIS_Y = 198;
const TICKS = [2010, 2015, 2020, 2025];

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Three fields, moving at once: organs in the cold, the brain in the cold and
 * gene editing, each a track of its dated steps on one shared year scale, so
 * the gaps between steps are true gaps in time. Each track starts faint, runs
 * solid from its first step to its latest, and carries on past it in
 * travelling dashes, all three to the same x past the end of the axis: no
 * track stops short. The tracks stay parallel and cool; they never converge
 * on a sun, and the drawing has no dawn shape.
 *
 * The steps are the ones in `hope.tracks`, so the chart always matches the
 * lists beside it. A step whose scope note names a preprint is drawn as an
 * open ring instead of a filled dot; the caption must then say so.
 *
 * The chart carries information, so it takes a `label` and is announced as one
 * image. The axis years are HTML (hidden from assistive technology, since the
 * label says them), so they stay readable at any width. The field names are
 * laid over the chart by the page, just above each track.
 *
 * Motion: the axis draws; the lead-ins, the ticks and the years arrive; the
 * three paths draw left to right; the steps settle in date order; then the
 * dashes set out. Afterwards only the dashes move, travelling on.
 */
export function ThreeTracks({
  label,
  className,
  play,
}: {
  /** Says what the chart shows: each field and the years of its steps. */
  label: string;
  className?: string;
  play?: boolean;
}) {
  const { fields } = hope.tracks;

  /* The steps arrive in date order, across the same window whatever the years. */
  const dated = fields.flatMap((field) => field.points.map((point) => point.year));
  const years = [...new Set(dated)].sort((a, b) => a - b);
  const arrival = (year: number) =>
    years.length > 1 ? round(2 + (3 * years.indexOf(year)) / (years.length - 1)) : 2;

  return (
    // The arrival is set here, not on the Plate, so the HTML years play with the drawing.
    <div
      role="img"
      aria-label={label}
      className={cn("relative", className)}
      data-art={play ? "play" : undefined}
    >
      <Plate viewBox={`0 0 ${WIDTH} 220`}>
        {/* The year axis and its ticks, faint. */}
        <path
          d={`M${SCALE.x0} ${AXIS_Y}H${SCALE.x1}`}
          opacity="0.3"
          pathLength={1}
          className="art-draw"
          style={step(0)}
        />
        <path
          d={TICKS.map((year) => `M${x(year)} ${AXIS_Y}v5`).join("")}
          opacity="0.3"
          className="art-fade"
          style={step(0.5)}
        />

        {fields.map((field, index) => {
          /* A track keeps its place even without steps, so the names laid over it stay in line. */
          if (field.points.length === 0) return null;
          const y = FIRST_TRACK + index * TRACK_GAP;
          const xs = field.points.map((point) => x(point.year));
          const first = Math.min(...xs);
          const latest = Math.max(...xs);
          return (
            <g key={field.id}>
              {/* Before the first dated step, faint. */}
              {first > SCALE.x0 ? (
                <path
                  d={`M${SCALE.x0} ${y}H${first}`}
                  opacity="0.3"
                  pathLength={1}
                  className="art-draw"
                  style={step(0.5)}
                />
              ) : null}

              {/* From the first step to the latest, solid. */}
              {latest > first ? (
                <path
                  d={`M${first} ${y}H${latest}`}
                  pathLength={1}
                  className="art-draw"
                  style={step(1 + index * 0.4, 1.2)}
                />
              ) : null}

              {field.points.map((point) => {
                const preprint = /preprint/i.test(point.scope ?? "");
                return (
                  <circle
                    key={point.id}
                    cx={x(point.year)}
                    cy={y}
                    r="4"
                    stroke={preprint ? undefined : "none"}
                    className={cn("art-rise", preprint ? "fill-white" : "fill-tide")}
                    style={step(arrival(point.year))}
                  />
                );
              })}

              {/* And on, past the latest step: the work continues. */}
              <Onward d={`M${latest + 8} ${y}H${ONWARD_END}`} order={6.5} dur={6} />
            </g>
          );
        })}
      </Plate>

      {TICKS.map((year) => (
        <p
          key={year}
          aria-hidden="true"
          className="type-label tabular art-fade absolute -translate-x-1/2 text-fathom"
          style={{ left: `${round((x(year) / WIDTH) * 100)}%`, top: "92.7%", ...step(0.5) }}
        >
          {year}
        </p>
      ))}
    </div>
  );
}
