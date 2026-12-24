"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import { useScrollPast } from "@/lib/slide";
import { COLD, depthOf, longTime, WARM, yearsAt } from "./cold";
import css from "./ColdScale.module.css";

export type ScaleMark = {
  id: string;
  celsius: number;
  name: string;
  text: ReactNode;
};

const degrees = (celsius: number) => `${formatTemperature(celsius)} °C`;
const spell = (celsius: number) => {
  const { number, unit } = longTime(celsius);
  return `${number} ${unit}`;
};

/** Labels sit beside their temperature, or as near as the label before them allows. */
function spread(marks: ReadonlyArray<ScaleMark>, gap = 0.148): number[] {
  const places = marks.map((mark) => depthOf(mark.celsius));
  for (let index = 1; index < places.length; index += 1) {
    places[index] = Math.max(places[index], places[index - 1] + gap);
  }
  places[places.length - 1] = Math.min(places[places.length - 1], 1);
  for (let index = places.length - 2; index >= 0; index -= 1) {
    places[index] = Math.min(places[index], places[index + 1] - gap);
  }
  return places;
}

/**
 * A thermometer from 37 °C to −196 °C. Sliding it works out how long six
 * minutes of chemistry would take at any degree between; its marks say what
 * stops where. Everything is on the page as served, at −196 °C. Where motion
 * is welcome it falls there once, from body temperature, when it is first
 * seen. On wide screens all of it fits on one: `children`, the heading and
 * its text, stand over the time it works out, beside the glass.
 */
export function ColdScale({
  before,
  after,
  beyond,
  control,
  note,
  marks,
  children,
}: {
  before: string;
  after: string;
  beyond: { text: ReactNode; years: number };
  control: string;
  note: ReactNode;
  marks: ReadonlyArray<ScaleMark>;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const fall = useRef(0);
  /** Where it stands, or where it is falling to. */
  const goal = useRef(COLD);
  const [celsius, setCelsius] = useState(COLD);

  function glide(to: number, from: number, seconds: number) {
    cancelAnimationFrame(fall.current);
    goal.current = to;
    const calm =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.hasAttribute("data-still");
    if (calm) {
      setCelsius(to);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / (seconds * 1000));
      const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      setCelsius(Math.round(from + (to - from) * eased));
      if (t < 1) fall.current = requestAnimationFrame(step);
    };
    fall.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    const node = root.current;
    const calm =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.hasAttribute("data-still");
    if (!node || calm || node.dataset.seen || node.getBoundingClientRect().top < window.innerHeight) return;

    // Still below the screen: warm it, and let it fall when it is reached.
    const warm = requestAnimationFrame(() => setCelsius(WARM));
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        node.dataset.seen = "";
        observer.disconnect();
        glide(COLD, WARM, 7);
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      cancelAnimationFrame(warm);
      cancelAnimationFrame(fall.current);
      observer.disconnect();
      setCelsius(COLD);
    };
  }, []);

  const scrollPast = useScrollPast(
    () => goal.current,
    (before) => glide(before, celsius, 0.6),
  );

  const { number, unit } = longTime(celsius);
  const places = spread(marks);

  return (
    <div ref={root} className={css.scale} style={{ "--at": depthOf(celsius) } as CSSProperties}>
      <div className={css.telling}>
        <div>{children}</div>
        <div className={css.answer}>
          <p className="type-body max-w-[20rem] text-sky">{before}</p>
          <p className="mt-4 lg:mt-3">
            <span className="type-figure tabular block text-[clamp(5.5rem,3rem+7vw,8.5rem)] leading-[0.9]">{number}</span>
            <span className="mt-2 block font-serif text-[2rem] leading-[1.1] font-light tracking-[-0.015em] lg:text-[2.25rem]">
              {unit}
            </span>
          </p>
          <p className="type-body mt-3 text-sky">
            {after} {degrees(celsius)}.
          </p>
          <p
            className="type-body mt-4 transition-opacity duration-1000"
            style={{ opacity: yearsAt(celsius) >= beyond.years ? 1 : 0 }}
          >
            {beyond.text}
          </p>
        </div>
      </div>

      <div className={css.rod}>
        <div className={css.tube} aria-hidden="true">
          <div className={css.heat} />
          <div className={css.shine} />
        </div>
        <svg className={css.ticks} viewBox={`0 0 12 ${WARM - COLD}`} preserveAspectRatio="none" aria-hidden="true">
          <path
            d={Array.from({ length: 23 }, (_, index) => 30 - index * 10)
              .map((tick) => `M0 ${WARM - tick}h${tick % 50 === 0 ? 12 : 7}`)
              .join("")}
            fill="none"
            stroke="#b5ddf5"
            strokeOpacity="0.6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <input
          type="range"
          className={css.input}
          min={COLD}
          max={WARM}
          step={1}
          value={celsius}
          aria-label={control}
          aria-valuetext={`${degrees(celsius)}: ${spell(celsius)}`}
          onChange={(event) => {
            cancelAnimationFrame(fall.current);
            if (root.current) root.current.dataset.seen = "";
            goal.current = Number(event.target.value);
            setCelsius(goal.current);
          }}
          {...scrollPast}
        />
        <span className={cn("type-body tabular", css.handle)} aria-hidden="true">
          {degrees(celsius)}
        </span>
      </div>

      <div className={css.marks}>
        <svg className={css.leaders} viewBox="0 0 96 1000" preserveAspectRatio="none" aria-hidden="true">
          {marks.map((mark, index) => {
            const from = depthOf(mark.celsius) * 1000;
            const to = places[index] * 1000;
            return (
              <path
                key={mark.id}
                d={`M0 ${from.toFixed(1)}H26L78 ${to.toFixed(1)}H96`}
                fill="none"
                stroke="#b5ddf5"
                strokeOpacity={celsius <= mark.celsius ? 0.85 : 0.35}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        <ol className={css.list}>
          {marks.map((mark, index) => {
            const reached = celsius <= mark.celsius;
            return (
              <li key={mark.id} className={css.mark} style={{ "--label": places[index] } as CSSProperties}>
                <button
                  type="button"
                  className={css.set}
                  onClick={() => {
                    if (root.current) root.current.dataset.seen = "";
                    glide(mark.celsius, celsius, 1.1);
                  }}
                >
                  <span
                    className={cn("type-figure text-[1.5rem] leading-[1.45] transition-colors duration-500", reached ? "text-white" : "text-sky")}
                  >
                    {degrees(mark.celsius)}
                  </span>
                  <span
                    className={cn("font-serif text-[1.5rem] leading-[1.45] transition-colors duration-500", css.name, reached ? "text-white" : "text-sky")}
                  >
                    {mark.name}
                  </span>
                </button>
                <p className={cn("type-body col-start-2 text-mist", css.text)}>{mark.text}</p>
                <p className={cn("type-body tabular col-start-2 text-mist", css.time)}>{spell(mark.celsius)}</p>
              </li>
            );
          })}
        </ol>
      </div>
      <p className={cn("type-small text-sky", css.note)}>{note}</p>
    </div>
  );
}
