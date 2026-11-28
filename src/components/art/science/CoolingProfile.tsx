import type { CSSProperties } from "react";
import type { DescentStage } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import { Plate, loop, step } from "../primitives";

/* Where the line begins, unlabelled: body temperature, as on the home page gauge. */
const START_C = 37;

/*
 * The glass transition of the solutions used: "roughly −120 °C to −130 °C"
 * (src/content/science.ts, the vitrify stage and the glossary).
 */
const GLASS_TRANSITION = { from: -120, to: -130 };

type Canvas = {
  width: number;
  height: number;
  /** The y of the start of the line and of the coldest stage. */
  top: number;
  floor: number;
  /** The x where the line starts and where the last stage's room ends. */
  left: number;
  right: number;
  /** How much of a stage's room its fall takes; the last fall is the slow one. */
  fall: number;
  lastFall: number;
};

/* One canvas for a phone, one for a wide screen, so the pen stays the same weight. */
const NARROW: Canvas = {
  width: 400,
  height: 320,
  top: 52,
  floor: 296,
  left: 1,
  right: 372,
  fall: 0.3,
  lastFall: 0.45,
};

const WIDE: Canvas = {
  width: 1104,
  height: 340,
  top: 56,
  floor: 312,
  left: 1,
  right: 1016,
  fall: 0.16,
  lastFall: 0.4,
};

const round = (value: number) => Math.round(value * 10) / 10;

function Chart({
  stages,
  canvas,
  className,
}: {
  stages: DescentStage[];
  canvas: Canvas;
  className?: string;
}) {
  const { width, height } = canvas;
  const coldest = Math.min(...stages.map((stage) => stage.temperatureC));
  const perDegree = (canvas.floor - canvas.top) / (START_C - coldest);
  const y = (celsius: number) => round(canvas.top + (START_C - celsius) * perDegree);

  /* Equal room for every stage: a fall, then a level shelf at the stage's temperature. */
  const room = (canvas.right - canvas.left) / stages.length;
  const steps = stages.map((stage, index) => {
    const last = index === stages.length - 1;
    const from = index === 0 ? START_C : stages[index - 1].temperatureC;
    const x0 = round(canvas.left + index * room);
    const run = room * (last ? canvas.lastFall : canvas.fall);
    const x1 = round(x0 + run);
    const mid = round(x0 + run / 2);
    return {
      stage,
      drop: from - stage.temperatureC,
      x0,
      x1,
      end: last ? width : round(canvas.left + (index + 1) * room),
      y0: y(from),
      y1: y(stage.temperatureC),
      fall: `C${mid} ${y(from)} ${mid} ${y(stage.temperatureC)} ${x1} ${y(stage.temperatureC)}`,
    };
  });

  /* The steepest fall is the rapid cooling through the range where ice can form. */
  const plunge = steps.reduce(
    (deepest, current, index) => (current.drop > steps[deepest].drop ? index : deepest),
    0,
  );
  const at = steps[plunge];

  const before = steps
    .slice(0, plunge)
    .map((part, index) => `${index === 0 ? `M${part.x0} ${part.y0}` : ""}${part.fall}H${part.end}`)
    .join("");
  const during = `M${at.x0} ${at.y0}${at.fall}`;
  const after = `M${at.x1} ${at.y1}H${at.end}${steps
    .slice(plunge + 1)
    .map((part) => `${part.fall}H${part.end}`)
    .join("")}`;

  const bandTop = y(GLASS_TRANSITION.from);
  const bandBottom = y(GLASS_TRANSITION.to);

  /*
   * Arrival, all inside about 2.5 seconds: the line as far as the plunge, the
   * plunge itself, then the rest. Each stage's mark and label arrive as the
   * line reaches them.
   */
  const reached = (index: number) => {
    if (index < plunge) return 1.5 + index * 3.5;
    if (index === plunge) return 10;
    return 14 + (index - plunge - 1) * 2;
  };
  const arriving = (index: number) =>
    ({ ...step(reached(index)), "--art-dur": "0.6s" }) as CSSProperties;

  return (
    <div className={cn("relative", className)}>
      <Plate viewBox={`0 0 ${width} ${height}`} className="text-white!">
        {/* The glass transition: a thin level band the line has to pass through. */}
        <rect
          x="0"
          y={bandTop}
          width={width}
          height={round(bandBottom - bandTop)}
          stroke="none"
          className="art-fade fill-white/12"
          style={step(1)}
        />

        {before ? (
          <path
            d={before}
            pathLength={1}
            className="art-draw"
            style={{ ...step(0), "--art-dur": `${0.45 * plunge}s` } as CSSProperties}
          />
        ) : null}
        <g
          className="art-fade"
          style={{ ...step(reached(plunge) - 2.5), "--art-dur": "0.5s" } as CSSProperties}
        >
          <path d={during} opacity="0.3" />
          <path d={during} strokeDasharray="5 7" className="art-flow" style={loop({ dur: 4 })} />
        </g>
        <path
          d={after}
          pathLength={1}
          className="art-draw"
          style={{ ...step(reached(plunge) + 1), "--art-dur": "0.9s" } as CSSProperties}
        />

        <g stroke="none" fill="currentColor">
          {steps.map((part, index) => (
            <circle
              key={part.stage.id}
              cx={part.x1 + 4}
              cy={part.y1}
              r="3"
              className="art-fade"
              style={arriving(index)}
            />
          ))}
        </g>
      </Plate>

      {/* Labels are HTML so they stay readable at any width. */}
      <p
        className="type-label art-fade absolute left-0 text-white/85"
        style={{ bottom: `${((height - bandTop + 5) / height) * 100}%`, ...step(1) }}
      >
        Glass transition
      </p>
      {steps.map((part, index) => (
        <p
          key={part.stage.id}
          className="art-fade absolute whitespace-nowrap"
          style={{
            left: `${((part.x1 + 1) / width) * 100}%`,
            bottom: `${((height - part.y1 + 8) / height) * 100}%`,
            ...arriving(index),
          }}
        >
          <span className="type-figure block text-[1.25rem] leading-none sm:text-[1.5rem] xl:text-[1.75rem]">
            {formatTemperature(part.stage.temperatureC)}
            <span className="ml-0.5 align-top text-[0.5em] tracking-normal">°C</span>
          </span>
          <span className="type-label mt-1 block text-white/90">{part.stage.phase}</span>
        </p>
      ))}
    </div>
  );
}

/**
 * The four stages as one falling line, for the deep band. Height is
 * temperature on an even scale, so the picture is true to the numbers: two
 * shallow steps to 10 °C and 0 °C, one long plunge to −130 °C, then a slower
 * descent to −196 °C, where the line runs on level. Every position is worked
 * out from the stages it is given.
 *
 * It is drawn twice, on a narrow canvas and on a wide one, and the page shows
 * whichever fits, so the line is the same weight on a phone and on a desk.
 *
 * Motion: the line draws itself from the surface, stage by stage, and each
 * temperature arrives as the line reaches it. Afterwards dashes keep
 * travelling down the plunge, the stretch that is cooled quickly; the shelf
 * at the bottom does not move.
 */
export function CoolingProfile({
  stages,
  className,
}: {
  stages: DescentStage[];
  className?: string;
}) {
  if (stages.length === 0) return null;
  const temperatures = stages.map((stage) => `${formatTemperature(stage.temperatureC)} °C`);

  return (
    <div
      role="img"
      aria-label={`Diagram: the temperature at the end of each stage, falling step by step: ${temperatures.join(", ")}.`}
      className={cn("text-white", className)}
    >
      <Chart stages={stages} canvas={NARROW} className="max-w-[30rem] lg:hidden" />
      <Chart stages={stages} canvas={WIDE} className="hidden lg:block" />
    </div>
  );
}
