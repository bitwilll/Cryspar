import type { CSSProperties } from "react";
import { Glass, glass, type GlassName } from "@/components/art/glass/Glass";
import type { HowItWorksContent } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import css from "./StageStory.module.css";

/** The body before the procedure, and at the end of each stage. */
export const STOPS = [37, 10, 0, -130, -196] as const;
export type Stop = (typeof STOPS)[number];

const frames: Record<Stop, GlassName> = {
  37: "stage-37",
  10: "stage-10",
  0: "stage-0",
  [-130]: "stage-130",
  [-196]: "stage-196",
};

/** The five pictures share one frame. */
const ratio = glass["stage-37"].width / glass["stage-37"].height;

/** Where a temperature lies beside the body: 37 °C at the crown (0), −196 °C at the soles (1). */
const depthOf = (celsius: number) => (STOPS[0] - celsius) / (STOPS[0] - STOPS[4]);

type Part = HowItWorksContent["longTerm"]["parts"][number];

/** Where each part of the vessel lies in its picture, as shares of the frame's width and height. */
const places: Record<Part["id"], { x: number; y: number }> = {
  level: { x: 0.8, y: 0.068 },
  nitrogen: { x: 0.835, y: 0.33 },
  walls: { x: 0.875, y: 0.59 },
};

/**
 * The body at one temperature, with a scale of the same height beside it: the
 * reading stands where that temperature lies between 37 °C and −196 °C. Given
 * several stops, their pictures lie over each other in one frame, for
 * StageStory to fade from one to the next. `parts` names the parts of the
 * vessel, on wide screens; the page says the same in words.
 */
export function StagePicture({
  stops,
  parts,
  alt = "",
  className,
}: {
  stops: ReadonlyArray<Stop>;
  parts?: ReadonlyArray<Part>;
  alt?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(css.picture, className)}
      style={
        {
          "--at": depthOf(stops[0]),
          "--ratio": ratio,
          "--parts": parts && stops.length === 1 ? 1 : 0,
        } as CSSProperties
      }
      data-picture=""
    >
      <div className={css.body}>
        {stops.map((stop, index) => (
          <Glass
            key={stop}
            name={frames[stop]}
            alt={index === 0 ? alt : ""}
            sizes="(min-width: 64rem) 23rem, (min-width: 40rem) 10rem, 8rem"
            className={css.frame}
          />
        ))}
      </div>
      <div className={css.scale} aria-hidden="true">
        {STOPS.map((stop) => (
          <span key={stop} className={css.tick} style={{ top: `${depthOf(stop) * 100}%` }} />
        ))}
        <p className={cn("type-figure", css.reading)}>
          <span data-reading="">{formatTemperature(stops[0])}</span>
          <span className={css.unit}>°C</span>
        </p>
        {parts?.map((part) => (
          <div
            key={part.id}
            className={css.part}
            style={{ "--x": places[part.id].x, "--y": places[part.id].y } as CSSProperties}
          >
            <p className={cn("font-serif", css.partName)}>{part.title}</p>
            <p className="type-small mt-1.5 text-sky">{part.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
