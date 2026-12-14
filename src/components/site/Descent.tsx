"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DescentStage } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";

const BODY_TEMPERATURE = 37;

type Reading = { temperature: number; active: number };

/**
 * The cooling protocol as a descent. The reading follows the reader: it is
 * interpolated from how far each stage has travelled past the middle of the
 * screen, so scrolling is the only thing that moves it.
 */
export function Descent({
  stages,
  signs,
}: {
  stages: DescentStage[];
  /** One small drawing per stage, in the same order, shown beside its words. */
  signs?: ReactNode[];
}) {
  const coldest = stages[stages.length - 1]?.temperatureC ?? -196;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<Array<HTMLElement | null>>([]);
  const [reading, setReading] = useState<Reading>({
    temperature: BODY_TEMPERATURE,
    active: -1,
  });

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const track = trackRef.current;
      if (!track) return;

      const focus = window.innerHeight * 0.5;
      const points = [
        { y: track.getBoundingClientRect().top, temperature: BODY_TEMPERATURE },
        ...stages.map((stage, index) => {
          const rect = stageRefs.current[index]?.getBoundingClientRect();
          return {
            y: rect ? rect.top + rect.height / 2 : 0,
            temperature: stage.temperatureC,
          };
        }),
      ];

      let temperature = points[0].temperature;
      let active = -1;
      const last = points[points.length - 1];

      if (focus >= last.y) {
        temperature = last.temperature;
        active = stages.length - 1;
      } else if (focus > points[0].y) {
        for (let index = 0; index < points.length - 1; index += 1) {
          const from = points[index];
          const to = points[index + 1];
          if (focus >= from.y && focus < to.y) {
            const ratio = (focus - from.y) / Math.max(to.y - from.y, 1);
            temperature = from.temperature + (to.temperature - from.temperature) * ratio;
            active = ratio > 0.5 ? index : index - 1;
            break;
          }
        }
      }

      const next = { temperature: Math.round(temperature), active };
      setReading((current) =>
        current.temperature === next.temperature && current.active === next.active
          ? current
          : next,
      );
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [stages]);

  const activeStage = reading.active >= 0 ? stages[reading.active] : null;

  const ticks = [
    { temperature: BODY_TEMPERATURE, label: "Body temperature" },
    ...stages.map((stage) => ({ temperature: stage.temperatureC, label: stage.phase })),
  ];

  /*
   * The scale gives each stage equal room rather than each degree: 10 °C and
   * 0 °C would otherwise sit on top of each other. The marker is interpolated
   * between whichever two ticks the reading lies between.
   */
  const position = (temperature: number) => {
    const steps = ticks.length - 1;
    if (temperature >= ticks[0].temperature) return "0%";
    if (temperature <= coldest) return "100%";
    for (let index = 0; index < steps; index += 1) {
      const from = ticks[index].temperature;
      const to = ticks[index + 1].temperature;
      if (temperature <= from && temperature >= to) {
        const within = from === to ? 0 : (from - temperature) / (from - to);
        return `${((index + within) / steps) * 100}%`;
      }
    }
    return "100%";
  };

  return (
    <div ref={trackRef} className="lg:grid lg:grid-cols-12 lg:gap-x-10">
      {/*
        The gauge: sticky beside the stages on large screens, a slim bar above
        them on small ones. Below lg the wrapper dissolves (display: contents)
        so the bar can stay pinned for the whole height of the track.
      */}
      <div className="contents lg:col-span-5 lg:block">
        <div className="sticky top-(--header-h) z-10 -mx-6 bg-[#135a80]/92 px-6 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 lg:top-[calc(var(--header-h)+3rem)] lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
          <div className="flex items-baseline justify-between gap-6 lg:block" aria-hidden="true">
            <p className="type-figure text-[2.5rem] leading-none text-white lg:text-[clamp(5rem,9.5vw,8.5rem)]">
              {formatTemperature(reading.temperature)}
              <span className="ml-1.5 align-top text-[0.34em] tracking-normal lg:ml-3">°C</span>
            </p>
            <p className="type-small text-right text-white lg:mt-4 lg:text-left lg:font-serif lg:text-[1.375rem] lg:leading-snug">
              {activeStage ? activeStage.phase : "Body temperature"}
            </p>
          </div>

          <div
            className="relative mt-3 h-px bg-white/30 lg:mt-12 lg:ml-1.5 lg:h-64 lg:w-px"
            aria-hidden="true"
          >
            {ticks.map((tick) => (
              <div
                key={`${tick.temperature}-${tick.label}`}
                className="absolute hidden items-center lg:flex"
                style={{ top: position(tick.temperature) }}
              >
                <span className="h-px w-3 -translate-y-px bg-white/55" />
                <span className="type-label tabular ml-3 -translate-y-px whitespace-nowrap text-white/90">
                  {formatTemperature(tick.temperature)} °C
                  <span className="ml-2 text-white/75">{tick.label}</span>
                </span>
              </div>
            ))}
            <span
              className="absolute top-1/2 left-(--at) size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_5px_rgb(255_255_255/0.22)] lg:top-(--at) lg:left-1/2"
              style={{ "--at": position(reading.temperature) } as React.CSSProperties}
            />
          </div>
        </div>
      </div>

      <ol className="mt-4 lg:col-span-6 lg:col-start-7 lg:mt-0">
        {stages.map((stage, index) => (
          <li
            key={stage.id}
            ref={(element) => {
              stageRefs.current[index] = element;
            }}
            className="flex min-h-[58svh] flex-col justify-center py-10 lg:min-h-[64svh]"
          >
            <div
              className={cn(
                "border-l pl-6 transition-colors duration-500 sm:pl-8",
                reading.active === index ? "border-white" : "border-white/22",
              )}
            >
              <div className="flex items-end justify-between gap-6 lg:block">
                <p className="type-figure text-[2.25rem] leading-none text-white lg:hidden">
                  {formatTemperature(stage.temperatureC)}
                  <span className="ml-1.5 align-top text-[0.4em] tracking-normal">°C</span>
                </p>
                {signs?.[index] ?? null}
              </div>
              <p className="type-label mt-4 text-white/90">
                <span className="sr-only">
                  Stage {index + 1} of {stages.length}, reaching{" "}
                  {formatTemperature(stage.temperatureC)} °C.{" "}
                </span>
                {stage.window}
              </p>
              <h3 className="type-h3 mt-2.5 text-white">{stage.title}</h3>
              <p className="type-body mt-4 max-w-[33rem] text-white/90">{stage.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
