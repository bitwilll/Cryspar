"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import type { TheChoiceContent, Tier } from "@/content/types";
import { cn } from "@/lib/cn";
import { useEarly } from "@/lib/early";
import { formatUsd } from "@/lib/format";
import { useScrollPast } from "@/lib/slide";
import styles from "./InProportion.module.css";

/** The sizes of estate the slider stops at, in millions of US dollars. The fee is always the smaller part. */
const ESTATES = [10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500];
const START = ESTATES.indexOf(25);

/** 0.04 → "4%"; 0.0083 → "0.8%"; 0.9967 → "99.7%" */
const percent = (share: number) =>
  `${(share * 100).toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;

/**
 * The fee beside the size of an estate: choose a membership, move the size,
 * and see what part of the whole the fee is and what passes on. Plain
 * arithmetic in the visitor's own browser; nothing is stored or sent.
 */
export function InProportion({
  copy,
  tiers,
}: {
  copy: TheChoiceContent["cost"];
  tiers: ReadonlyArray<Pick<Tier, "id" | "name" | "priceUsd" | "priceIsFrom">>;
}) {
  const [tierId, setTierId] = useState(tiers[0].id);
  const [stop, setStop] = useState(START);
  const scrollPast = useScrollPast(() => stop, setStop);
  const part = useRef<HTMLDivElement>(null);
  // Without this a membership chosen before the page is awake would stand beside the share of another.
  useEarly(part);
  const id = useId();

  const tier = tiers.find((one) => one.id === tierId) ?? tiers[0];
  const estate = ESTATES[stop] * 1_000_000;
  const share = tier.priceUsd / estate;
  // Taken from the fee as it is shown, so that the two always add up to the whole.
  const rest = 1 - Math.round(share * 1000) / 1000;

  return (
    <div ref={part} className="grid gap-x-10 gap-y-9 lg:grid-cols-12 print:gap-y-5">
      <div className="lg:col-span-12">
        <div className={styles.whole} style={{ "--share": share * 100 } as CSSProperties} aria-hidden="true">
          <div className={styles.fee} />
        </div>
        <dl className="mt-5 flex flex-wrap justify-between gap-x-8 gap-y-5">
          <div>
            <dt className="type-body text-fathom">{copy.fee}</dt>
            <dd className="type-figure text-[clamp(1.75rem,1.2rem+2.3vw,3.25rem)] leading-tight">
              {percent(share)}
            </dd>
            <dd className="type-body tabular text-fathom">
              {tier.priceIsFrom ? "from " : ""}
              {formatUsd(tier.priceUsd)}
            </dd>
          </div>
          <div className="ml-auto text-right">
            <dt className="type-body text-fathom">{copy.rest}</dt>
            <dd className="type-figure text-[clamp(1.75rem,1.2rem+2.3vw,3.25rem)] leading-tight">
              {percent(rest)}
            </dd>
            <dd className="type-body tabular text-fathom">
              {tier.priceIsFrom ? "up to " : ""}
              {formatUsd(estate - tier.priceUsd)}
            </dd>
          </div>
        </dl>
        <p role="status" className="sr-only">
          {`${tier.name}: ${tier.priceIsFrom ? "from " : ""}${percent(share)} of ${formatUsd(estate)}.`}
        </p>
      </div>

      <div className="lg:col-span-6">
        <label htmlFor={`${id}-estate`} className="flex flex-wrap items-baseline justify-between gap-x-6">
          <span className="type-h4">{copy.estate}</span>
          <span className="type-figure text-[1.75rem]">{formatUsd(estate)}</span>
        </label>
        <input
          id={`${id}-estate`}
          type="range"
          min={0}
          max={ESTATES.length - 1}
          step={1}
          value={stop}
          autoComplete="off"
          aria-valuetext={`$${ESTATES[stop]} million`}
          onChange={(event) => setStop(Number(event.target.value))}
          {...scrollPast}
          className={cn("range mt-3 h-11", styles.slider)}
          style={{ "--fill": `${(stop / (ESTATES.length - 1)) * 100}%` } as CSSProperties}
        />
        <p className="type-small mt-4 max-w-[30rem] text-fathom">{copy.note}</p>
      </div>

      <fieldset className="lg:col-span-5 lg:col-start-8 lg:mt-3">
        <legend className="type-h4 mb-3">{copy.choose}</legend>
        {tiers.map((one) => (
          <label key={one.id} className={styles.pick}>
            <input
              type="radio"
              name={`${id}-tier`}
              checked={one.id === tier.id}
              autoComplete="off"
              onChange={() => setTierId(one.id)}
            />
            <span className={cn(styles.name, "type-h4")}>{one.name}</span>
            <span className="type-figure text-[1.375rem]">
              {one.priceIsFrom ? <span className="type-small font-sans tracking-normal text-fathom">from </span> : null}
              {formatUsd(one.priceUsd)}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
