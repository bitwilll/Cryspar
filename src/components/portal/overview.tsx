"use client";

import { useId, useState } from "react";
import { ReadinessArc } from "@/components/art/portal/ReadinessArc";
import { Check } from "@/components/ui";
import { cn } from "@/lib/cn";
import { readinessItems } from "@/lib/portal/sample";
import {
  setReadiness,
  useCheckIn,
  useReadiness,
  useReserveShare,
} from "@/lib/portal/stores";
import { figure, Unit } from "./primitives";

/* ───────────── Readiness ───────────── */

export function Readiness() {
  const inPlace = useReadiness();
  const headingId = useId();
  const total = readinessItems.length;
  const done = inPlace.length;
  // Motion and the spoken count start with the visitor's first tick, not with saved data arriving.
  const [ticked, setTicked] = useState(false);

  return (
    <section
      aria-labelledby={headingId}
      className="glass rounded-[1.25rem] p-5 sm:p-8 lg:p-10"
    >
      <h2 id={headingId} className="type-h3">
        Readiness
      </h2>
      <p className="type-small mt-1 text-fathom">
        What is in place for the day it is needed. Tick each one as it is done.
      </p>

      {/* The count, and the same count drawn: one station on the arc for each item. */}
      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-7">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className={cn(figure.large, "text-abyss")}>
            {done}
            <span className="text-[0.5em] text-fathom"> of {total}</span>
          </span>
          <span className="type-body text-fathom">in place</span>
        </p>
        <ReadinessArc
          done={done}
          total={total}
          settled={ticked}
          className="w-full max-w-[17.5rem] sm:w-[15rem] xl:w-[14rem]"
        />
      </div>
      <p role="status" className="sr-only">
        {ticked ? `${done} of ${total} in place` : ""}
      </p>

      <ul className="mt-6 divide-y divide-abyss/10 border-t border-abyss/10">
        {readinessItems.map((item) => {
          const checked = inPlace.includes(item.id);
          return (
            <li key={item.id}>
              <label className="flex min-h-13 cursor-pointer items-center gap-4 py-2">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) => {
                    setTicked(true);
                    setReadiness(item.id, event.target.checked);
                  }}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-6 flex-none place-items-center rounded-md ring-1 ring-inset",
                    // High-contrast modes drop shadows and fills: draw a real edge.
                    "forced-colors:border forced-colors:border-[CanvasText] forced-colors:peer-checked:bg-[Highlight]",
                    ticked &&
                      "transition-colors duration-200 motion-reduce:transition-none",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-tide",
                    checked
                      ? "bg-tide text-white ring-tide"
                      : "bg-white/80 text-transparent ring-abyss/55",
                  )}
                >
                  <Check
                    className={cn(
                      ticked &&
                        "transition-transform duration-300 ease-calm motion-reduce:transition-none",
                      checked ? "scale-100" : "scale-50",
                    )}
                  />
                </span>
                <span className="type-body text-abyss">{item.label}</span>
                <span
                  aria-hidden="true"
                  className="type-label ml-auto flex-none pl-2 text-fathom"
                >
                  {checked ? "In place" : "To do"}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────────── Legacy summary ───────────── */

/** The two legacy figures the overview shows. Reads the same stores as the Legacy page. */
export function LegacySummaryFigures() {
  const share = useReserveShare();
  const { daysLeft } = useCheckIn();

  return (
    <dl className="mt-5 grid grid-cols-2 gap-5">
      <div>
        <dt className="type-label text-fathom">Next BitWill check-in</dt>
        <dd className="mt-1">
          <CheckInDays daysLeft={daysLeft} />
        </dd>
      </div>
      <div>
        <dt className="type-label text-fathom">Held in reserve for you</dt>
        <dd className={cn(figure.small, "mt-1 text-abyss")}>
          {share}
          <Unit>%</Unit>
        </dd>
      </div>
    </dl>
  );
}

/** “In 154 days”, “Due today”, “12 days overdue”, or a quiet placeholder before the clock is known. */
export function CheckInDays({
  daysLeft,
  className,
}: {
  daysLeft: number | null;
  className?: string;
}) {
  if (daysLeft === null) {
    return (
      <span className={cn(figure.small, "text-fathom", className)}>
        <span aria-hidden="true">…</span>
        <span className="sr-only">Counting the days</span>
      </span>
    );
  }
  const text =
    daysLeft > 1
      ? `In ${daysLeft} days`
      : daysLeft === 1
        ? "Tomorrow"
        : daysLeft === 0
          ? "Due today"
          : `${-daysLeft} ${daysLeft === -1 ? "day" : "days"} overdue`;
  return (
    <span className={cn(figure.small, "text-abyss", className)}>{text}</span>
  );
}
