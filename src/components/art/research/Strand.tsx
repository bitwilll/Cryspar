"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useLive } from "@/lib/live";
import { useStill } from "@/lib/motion";
import { useScrollPast } from "@/lib/slide";
import css from "./Strand.module.css";

/* ───────────── The shape of it ─────────────
 *
 * The strand is seen from the side, one letter every 100 units. In the reading
 * window, around x = 0, it lies flat like a ladder, so that it can be read;
 * towards both edges it winds into the double helix it is.
 */
const STEP = 100;
const REACH = 125;
/** Where the winding begins, in letters from the middle. */
const FLAT = 4.7;

const twist = (x: number) => {
  const beyond = Math.max(0, Math.abs(x) - FLAT);
  return Math.sign(x) * ((beyond * beyond) / (beyond + 1.1)) * 1.02;
};

const ease = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** One of the two rails, cut where it passes from the front of the helix to the back. */
function rail(side: 1 | -1) {
  const front: string[] = [];
  const back: string[] = [];
  let line: string[] = [];
  let before: boolean | null = null;
  for (let x = -20; x <= 20; x += 0.125) {
    const angle = twist(x);
    const near = side * Math.sin(angle) >= -1e-9;
    const point = `${Math.round(x * STEP)} ${(-side * REACH * Math.cos(angle)).toFixed(1)}`;
    if (before !== null && near !== before) {
      line.push(point);
      (before ? front : back).push(`M${line.join("L")}`);
      line = [];
    }
    line.push(point);
    before = near;
  }
  (before ? front : back).push(`M${line.join("L")}`);
  return { front: front.join(""), back: back.join("") };
}

const RAILS = [rail(1), rail(-1)];
const PARTNER: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

/**
 * Gene editing, done by hand: slide the strand past a guide that knows nine
 * letters, until all nine match; then change the one letter that is wrong.
 *
 * Served, and without scripts, it shows the letter already changed and every
 * text; once it can answer, it begins at the beginning.
 */
export function Strand({
  strand,
  wrong,
  right,
  from,
  length,
  start = 3,
  control,
  labels,
  texts,
}: {
  strand: string;
  /** The place of the letter that differs, and what most people have there. */
  wrong: number;
  right: string;
  /** Where the guide's letters begin, and how many it has. */
  from: number;
  length: number;
  start?: number;
  control: string;
  labels: { find: string; change: string; again: string; tally: string };
  texts: { searching: ReactNode; close: ReactNode; found: ReactNode; changed: ReactNode };
}) {
  const live = useLive();
  const [still] = useStill();
  const [at, setAt] = useState(start);
  const [mended, setMended] = useState(false);
  const travel = useRef(0);
  const hold = useRef<{ x: number; at: number; moved: boolean } | null>(null);
  const picture = useRef<SVGSVGElement>(null);

  useEffect(() => () => cancelAnimationFrame(travel.current), []);

  const last = strand.length - length;
  const guide = strand.slice(from, from + length);
  const middle = (length - 1) / 2;
  const place = live ? at : from;
  const changed = !live || mended;
  const near = Math.round(place);
  const matches = [...guide].filter((letter, i) => strand[near + i] === letter).length;
  const settled = Math.abs(place - near) < 0.02;
  const found = settled && matches === length;
  const state = changed ? "changed" : found ? "found" : settled && matches === length - 1 ? "close" : "searching";

  function glide(to: number, seconds: number) {
    cancelAnimationFrame(travel.current);
    const goal = Math.min(last, Math.max(0, to));
    if (still || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAt(goal);
      return;
    }
    const began = performance.now();
    const first = at;
    const frame = (time: number) => {
      const t = Math.min(1, (time - began) / (seconds * 1000));
      const eased = seconds > 0.6 ? ease(0, 1, t) : 1 - (1 - t) ** 3;
      setAt(t === 1 ? goal : first + (goal - first) * eased);
      if (t < 1) travel.current = requestAnimationFrame(frame);
    };
    travel.current = requestAnimationFrame(frame);
  }

  const scrollPast = useScrollPast(
    () => near,
    (before) => glide(before, 0.3),
  );

  function onKey(event: KeyboardEvent) {
    const next = {
      ArrowRight: near + 1,
      ArrowUp: near + 1,
      ArrowLeft: near - 1,
      ArrowDown: near - 1,
      PageUp: near + 5,
      PageDown: near - 5,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    glide(next, 0.22);
  }

  function onDown(event: PointerEvent<SVGSVGElement>) {
    if (changed || event.button !== 0) return;
    cancelAnimationFrame(travel.current);
    hold.current = { x: event.clientX, at, moved: false };
  }

  function onMove(event: PointerEvent<SVGSVGElement>) {
    const held = hold.current;
    const matrix = picture.current?.getScreenCTM();
    if (!held || !matrix) return;
    const across = event.clientX - held.x;
    if (!held.moved) {
      if (Math.abs(across) < 5) return;
      held.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    // The strand goes with the hand, letter for letter.
    setAt(Math.min(last, Math.max(0, held.at - across / (STEP * matrix.a))));
  }

  function onUp() {
    if (hold.current?.moved) glide(Math.round(at), 0.18);
    hold.current = null;
  }

  const rungs = [];
  const first = Math.floor(place + middle - 13);
  for (let index = first; index <= first + 27; index++) {
    const x = index - place - middle;
    const bar = 1 - ease(FLAT - 0.35, FLAT + 0.75, Math.abs(x));
    const own = index === wrong && changed ? right : strand[index];
    const slot = Math.round(x + middle);
    const inside = slot >= 0 && slot < length && Math.abs(x) < FLAT;
    const matched = inside && !changed && settled && own === guide[slot];
    rungs.push({
      index,
      x: x * STEP,
      flat: Math.cos(twist(x)),
      width: 14 + 66 * bar,
      letter: bar > 0.4 && own ? own : null,
      matched,
      mark: index === wrong ? (changed ? "mended" : found ? "wrong" : null) : null,
    });
  }

  return (
    <div className={css.strand} data-state={state}>
      <svg
        ref={picture}
        viewBox="-2000 -285 4000 480"
        preserveAspectRatio="xMidYMid slice"
        className={css.picture}
        aria-hidden="true"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {RAILS.map(({ back }, index) => (
          <path key={index} d={back} className={css.back} />
        ))}
        {rungs.map(({ index, x, flat, width, letter, matched, mark }) => (
          <g
            key={index}
            transform={`translate(${x.toFixed(2)} 0) scale(1 ${flat.toFixed(4)})`}
            className={css.rung}
            data-matched={matched || undefined}
            data-mark={mark ?? undefined}
          >
            <rect x={-width / 2} y={-REACH + 9} width={width} height={REACH - 14} rx={Math.min(10, width / 2)} />
            <rect x={-width / 2} y={5} width={width} height={REACH - 14} rx={Math.min(10, width / 2)} className={css.partner} />
            {letter ? (
              <>
                <text y={-REACH / 2 + 2}>{letter}</text>
                <text y={REACH / 2 - 1} className={css.partner}>
                  {PARTNER[letter]}
                </text>
              </>
            ) : null}
          </g>
        ))}
        {RAILS.map(({ front }, index) => (
          <g key={index}>
            <path d={front} className={css.front} />
            <path d={front} className={css.gleam} transform="translate(0 -3.500)" />
          </g>
        ))}
        <g className={css.guide}>
          <rect x={-(middle + 0.56) * STEP} y={-268} width={(length - 1 + 1.12) * STEP} height={76} rx={38} />
          {[...guide].map((letter, i) => (
            <g key={i} data-matched={(!changed && settled && strand[near + i] === letter) || undefined}>
              <path d={`M${(i - middle) * STEP} -190v46`} />
              <text x={(i - middle) * STEP} y={-228}>
                {letter}
              </text>
            </g>
          ))}
        </g>
      </svg>

      <div className={css.below}>
        <div className={css.control}>
          <input
            type="range"
            min={0}
            max={last}
            step={0.01}
            value={place}
            disabled={changed}
            aria-label={control}
            aria-valuetext={`Place ${near + 1} of ${last + 1}: ${matches} of ${length} letters match`}
            className={css.slider}
            onChange={(event) => {
              cancelAnimationFrame(travel.current);
              setAt(Number(event.currentTarget.value));
            }}
            onPointerUp={() => glide(Math.round(at), 0.18)}
            onKeyDown={onKey}
            {...scrollPast}
          />
        </div>
        <p className={css.count} aria-hidden="true">
          {changed ? 1 : matches}
          <span> {changed ? labels.tally : `of ${length}`}</span>
        </p>
        <div className={css.words}>
          <div aria-live="polite" className={css.said}>
            {(["searching", "close", "found", "changed"] as const).map((name) =>
              // Until it can answer, everything it would say, except what belongs to a near miss.
              (live ? name === state : name !== "close") ? <p key={name}>{texts[name]}</p> : null,
            )}
          </div>
          {live ? (
            <div className={css.actions}>
              {changed ? (
                <button
                  type="button"
                  className={cn(css.button, css.quiet)}
                  onClick={() => {
                    setMended(false);
                    glide(start, 1.2);
                  }}
                >
                  {labels.again}
                </button>
              ) : found ? (
                <button type="button" className={css.button} onClick={() => setMended(true)}>
                  {labels.change}
                </button>
              ) : (
                <button type="button" className={cn(css.button, css.quiet)} onClick={() => glide(from, 1.6)}>
                  {labels.find}
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
