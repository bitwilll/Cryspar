import { Reveal } from "@/components/art/Reveal";
import { SourceMarks } from "@/components/site/SourceMarks";
import type { RungStatus, ScaleRung, Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { Horizon, Onward, Plate, step } from "../primitives";

/**
 * The scale ladder: what the cold already keeps, rung by rung, from single
 * cells to whole organs, ending in open sky.
 *
 * Two parts that say the same thing. A plate of rising steps, one tread per
 * rung, from the waterline on the left toward open sky on the right; and the
 * list of rungs beside it, which carries every word, year, status and source.
 * The plate repeats the list, so it is hidden from assistive technology.
 *
 * Honest by construction, and cool, like every data graphic on the site:
 * - The steps are ordinal. Every tread is the same width and every rise the
 *   same height, and the caption says the steps are not drawn to scale.
 * - Each tread carries the sign of its status, heaviest for the most settled:
 *   a ringed dot for routine practice, a dot for a research result, an open
 *   ring for a preprint. The legend under the plate is built from the rungs.
 * - Every rung is a reported result, and the frontier is never one. After
 *   the last tread the line carries on in travelling dashes, up and to the
 *   right into open sky, at the climb's own gradient: no tread, sign, label
 *   or wash, and nothing at its end, so it counts no steps still to come.
 *
 * Motion: the waterline draws, the steps climb from left to right, and each
 * status sign settles onto its tread as the line reaches it. Afterwards the
 * dashes past the last tread keep travelling forward, up and to the right.
 *
 * Used on /science; another page can pass its own rungs, sources and labels.
 */

const DEFAULT_LABELS: Record<RungStatus, string> = {
  routine: "Routine practice",
  shown: "Shown in research",
  preprint: "Preprint, not yet peer reviewed",
};

const STATUS_ORDER: RungStatus[] = ["routine", "shown", "preprint"];

/* The plate's canvas. */
const WIDTH = 400;
const HEIGHT = 244;
const WATERLINE = 222;
const LEFT = 16;
/* Where the last tread ends. The open run carries on from there to SKY_X. */
const BUILT = 316;
const SKY_X = 396;
/* The y of the first tread and of the last. */
const LOWEST = 196;
const HIGHEST = 64;

const round = (value: number) => Math.round(value * 10) / 10;

/* The open run keeps the climb's mean gradient, from the waterline to the end of the last tread. */
const SKY_Y = round(HIGHEST - ((SKY_X - BUILT) * (WATERLINE - HIGHEST)) / (BUILT - LEFT));

function treads(count: number) {
  const width = (BUILT - LEFT) / count;
  const rise = count > 1 ? (LOWEST - HIGHEST) / (count - 1) : 0;
  return Array.from({ length: count }, (_, index) => ({
    x0: round(LEFT + index * width),
    x1: round(LEFT + (index + 1) * width),
    y: round(LOWEST - index * rise),
  }));
}

/** A status sign on a tread of the plate. */
function TreadSign({ status, cx, cy, order }: { status: RungStatus; cx: number; cy: number; order: number }) {
  return (
    <g className="art-rise" style={step(order, 0.7)}>
      {status === "routine" ? (
        <>
          <circle cx={cx} cy={cy} r="4.6" />
          <circle cx={cx} cy={cy} r="1.9" stroke="none" fill="currentColor" />
        </>
      ) : null}
      {status === "shown" ? <circle cx={cx} cy={cy} r="2.9" stroke="none" fill="currentColor" /> : null}
      {status === "preprint" ? <circle cx={cx} cy={cy} r="3.4" /> : null}
    </g>
  );
}

function LadderPlate({ rungs }: { rungs: ScaleRung[] }) {
  const steps = treads(rungs.length);
  const last = steps.at(-1);
  const builtPath =
    steps.length > 0 ? `M${LEFT} ${WATERLINE}${steps.map((tread) => `V${tread.y}H${tread.x1}`).join("")}` : "";
  const openPath = `M${last ? `${last.x1} ${last.y}` : `${LEFT} ${WATERLINE}`}L${SKY_X} ${SKY_Y}`;

  return (
    <Plate viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      {/* What has been built rests on the water as a quiet wash. */}
      {builtPath ? (
        <path d={`${builtPath}V${WATERLINE}Z`} stroke="none" className="art-fade fill-haze" style={step(6, 1)} />
      ) : null}

      <Horizon y={WATERLINE} from={4} to={WIDTH - 4} />

      {builtPath ? <path d={builtPath} pathLength={1} className="art-draw" style={step(1, 1.6)} /> : null}

      {steps.map((tread, index) => (
        <TreadSign
          key={rungs[index].id}
          status={rungs[index].status}
          cx={round((tread.x0 + tread.x1) / 2)}
          cy={round(tread.y - 10)}
          order={round(1.5 + (index * 8.4) / Math.max(steps.length - 1, 1))}
        />
      ))}

      {/* Open sky: past the last tread the line is still being drawn, its dashes travelling on. */}
      <Onward d={openPath} order={8} dur={6} />
    </Plate>
  );
}

/** The same signs at text size, for the legend and each rung's status line. */
function StatusSign({ status }: { status: RungStatus }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className="size-3 flex-none"
    >
      {status === "routine" ? (
        <>
          <circle cx="6" cy="6" r="4.4" />
          <circle cx="6" cy="6" r="1.6" stroke="none" fill="currentColor" />
        </>
      ) : null}
      {status === "shown" ? <circle cx="6" cy="6" r="3" stroke="none" fill="currentColor" /> : null}
      {status === "preprint" ? <circle cx="6" cy="6" r="3.4" /> : null}
    </svg>
  );
}

export function ScaleLadder({
  rungs,
  sources,
  basePath = "/science",
  statusLabels,
  caption = "Ordered by size, not drawn to scale.",
  className,
}: {
  /** Smallest first. The plate draws open sky after the last. */
  rungs: ScaleRung[];
  /** The page's source list, for the citation marks. */
  sources: Source[];
  /** The page whose source list the marks point to. */
  basePath?: string;
  statusLabels?: Partial<Record<RungStatus, string>>;
  /** One line under the plate, before the legend. */
  caption?: string;
  className?: string;
}) {
  const labels = { ...DEFAULT_LABELS, ...statusLabels };
  const present = STATUS_ORDER.filter((status) => rungs.some((rung) => rung.status === status));

  return (
    <div className={cn("grid gap-x-10 gap-y-12 lg:grid-cols-12", className)}>
      <Reveal
        as="figure"
        className="max-w-[30rem] lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:col-span-5 lg:max-w-none lg:self-start"
      >
        <LadderPlate rungs={rungs} />
        <figcaption className="mt-6">
          <p className="type-small max-w-[24rem] text-fathom">{caption}</p>
          <ul className="type-label mt-3 flex flex-wrap gap-x-5 gap-y-2 text-tide-deep">
            {present.map((status) => (
              <li key={status} className="flex items-center gap-2">
                <StatusSign status={status} />
                {labels[status]}
              </li>
            ))}
          </ul>
        </figcaption>
      </Reveal>

      <ol className="border-b border-abyss/14 lg:col-span-6 lg:col-start-7">
        {rungs.map((rung) => (
          <li
            key={rung.id}
            className="grid grid-cols-[4.25rem_1fr] gap-x-5 border-t border-abyss/14 py-6 sm:grid-cols-[5.25rem_1fr] sm:gap-x-8"
          >
            <div className="col-start-2 row-start-1">
              <h3 className="type-h4 text-abyss">{rung.scale}</h3>
              <p className="type-label mt-1.5 text-tide-deep">
                <span className="inline-flex items-center gap-2 align-middle">
                  <StatusSign status={rung.status} />
                  {labels[rung.status]}
                </span>
              </p>
              {rung.scope ? <p className="type-label mt-1 text-fathom">{rung.scope}</p> : null}
            </div>
            <p className="type-figure col-start-1 row-span-2 row-start-1 pt-0.5 text-[1.625rem] leading-none text-abyss sm:text-[1.875rem]">
              {rung.year}
            </p>
            <p className="type-small col-start-2 mt-3 max-w-[34rem] text-fathom">
              {rung.result}
              <SourceMarks ids={rung.sourceIds} sources={sources} basePath={basePath} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
