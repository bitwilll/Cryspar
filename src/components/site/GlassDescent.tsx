"use client";

import Link from "next/link";
import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Glass, glass } from "@/components/art/glass/Glass";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Container } from "@/components/ui";
import type { HomeDescentStop } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import { useLive } from "@/lib/live";
import { useStill } from "@/lib/motion";
import { newest } from "@/lib/newest";
import { useScrollPast } from "@/lib/slide";
import css from "./GlassDescent.module.css";

/*
 * The scale. Like a slide rule, it is stretched where there is something to
 * see: at an even spacing 10 °C and 0 °C would lie on top of each other. The
 * five stops lie at these places along it, from 0 to 1, and every tick stands
 * at its own true temperature.
 */
const PLACES = [0, 0.2, 0.36, 0.7, 1];
const LAST = PLACES.length - 1;
/** The slider counts in thousandths of the scale. */
const UNITS = 1000;
/** Let go this close to a stop and the bead settles on it. */
const PULL = 0.028;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const smooth = (from: number, to: number, value: number) => {
  const at = clamp((value - from) / (to - from), 0, 1);
  return at * at * (3 - 2 * at);
};

/** The stop at or before a place, and how far it is from there to the next one, 0 to 1. */
function between(at: number): [number, number] {
  let from = 0;
  while (from < LAST - 1 && at >= PLACES[from + 1]) from += 1;
  return [from, clamp((at - PLACES[from]) / (PLACES[from + 1] - PLACES[from]), 0, 1)];
}

function temperatureAt(at: number, degrees: number[]): number {
  const [from, into] = between(at);
  return mix(degrees[from], degrees[from + 1], into);
}

function placeOf(temperature: number, degrees: number[]): number {
  let from = 0;
  while (from < LAST - 1 && temperature <= degrees[from + 1]) from += 1;
  const into = (degrees[from] - temperature) / (degrees[from] - degrees[from + 1]);
  return mix(PLACES[from], PLACES[from + 1], clamp(into, 0, 1));
}

/** How much of each picture is showing. The next one comes up over this one, which only then leaves. */
function shares(at: number): number[] {
  const [from, into] = between(at);
  return PLACES.map((_, index) =>
    index === from ? 1 - smooth(0.8, 1, into) : index === from + 1 ? smooth(0.04, 0.94, into) : 0,
  );
}

/* ───────────── What moves it ───────────── */

/** `bead` is where the hand holds it. `at` is what is shown, which comes after the hand a moment later. */
type View = { at: number; bead: number };

type Dial = {
  /** Under a finger: the bead is there at once, and the rest follows softly. */
  follow: (to: number) => void;
  /** To a stop, slowly enough to watch. */
  travel: (to: number, ms: number) => void;
  /** Straight there. */
  jump: (to: number) => void;
  goal: () => number;
  /** Goes on with what a stop broke off. */
  resume: () => void;
  stop: () => void;
};

/** `rest` is told every time the reading comes to a halt. */
function createDial(show: (view: View) => void, rest: (at: number) => void): Dial {
  let at = 0;
  let bead = 0;
  let goal = 0;
  let trip: { at: number; bead: number; since: number; ms: number } | null = null;
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    if (trip) {
      const t = clamp((now - trip.since) / trip.ms, 0, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      at = mix(trip.at, goal, eased);
      bead = mix(trip.bead, goal, eased);
      if (t === 1) trip = null;
    } else {
      at = mix(at, goal, 1 - Math.exp(-Math.max(0, now - last) / 85));
      if (Math.abs(goal - at) < 0.0006) at = goal;
    }
    last = now;
    show({ at, bead });
    const done = !trip && at === goal;
    frame = done ? 0 : requestAnimationFrame(tick);
    if (done) rest(at);
  }

  function start() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  return {
    follow(to) {
      trip = null;
      goal = bead = to;
      start();
    },
    travel(to, ms) {
      goal = to;
      if (at === to && bead === to) return;
      trip = { at, bead, since: performance.now(), ms };
      start();
    },
    jump(to) {
      cancelAnimationFrame(frame);
      frame = 0;
      trip = null;
      at = bead = goal = to;
      show({ at, bead });
      rest(at);
    },
    goal: () => goal,
    resume() {
      if (trip || at !== goal) start();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}

/* ───────────── Its parts ───────────── */

/** One picture of the body. Its share of the light changes many times a second; the picture itself never does. */
const Body = memo(function Body({ id }: { id: HomeDescentStop["id"] }) {
  return (
    <Glass
      name={`stage-${id}`}
      sizes="(min-width: 64rem) 20rem, (min-width: 40rem) 14rem, 10rem"
      className="absolute inset-0 h-full! w-full! object-contain object-bottom"
    />
  );
});

/**
 * A tick for every two degrees (five on phones, where two would run together),
 * a longer one for every ten, and the longest at the five stops.
 */
const Ticks = memo(function Ticks({ degrees }: { degrees: number[] }) {
  const every = (step: number) => {
    const first = Math.floor(degrees[0] / step);
    const last = Math.ceil(degrees[LAST] / step);
    return Array.from({ length: first - last + 1 }, (_, index) => (first - index) * step);
  };
  const lines = (at: number[], height: number) =>
    at.map((t) => `M${(placeOf(t, degrees) * 1000).toFixed(2)} 24v-${height}`).join("");
  return (
    <svg viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
      <path d={lines(every(5), 6)} className={css.coarse} />
      <path d={lines(every(2), 6)} className={css.fine} />
      <path d={lines(every(10), 11)} />
      <path d={lines(degrees, 24)} />
    </svg>
  );
});

export type DescentStopShown = HomeDescentStop & {
  /** The sources of its words, as numbered on the page. */
  marks: Array<{ id: string; number: number }>;
};

/**
 * The descent, in the visitor's hand. They move a temperature from 37 °C to
 * −196 °C, and the body in front of them turns to glass, while the reading,
 * the light in the water and the words follow. It is a real slider, with the
 * five stops as buttons under it.
 *
 * When it first comes into view it goes down to the first stop by itself, once
 * and slowly, which is all the instruction it needs. It does not if the page
 * may not move, or if a hand was there first. Without scripts the five stages
 * stand one after another (GlassDescent.module.css).
 *
 * `children` are the heading and its paragraph; `after` is the way on.
 */
export function GlassDescent({
  id,
  labelledBy,
  control,
  stops,
  children,
  after,
}: {
  id?: string;
  labelledBy: string;
  control: string;
  stops: DescentStopShown[];
  children: ReactNode;
  after?: ReactNode;
}) {
  const degrees = useMemo(() => stops.map(({ temperatureC }) => temperatureC), [stops]);
  const [{ at, bead }, setView] = useState<View>({ at: 0, bead: 0 });
  const [pulse, setPulse] = useState(0);
  const [still] = useStill();
  const live = useLive();

  const dial = useRef<Dial | null>(null);
  const touched = useRef(false);
  const scale = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // The page may be left and come back to: the dial stays where it was. Each stop is met with one crest of light.
    const made = (dial.current ??= createDial(setView, (halt) => {
      if (PLACES.includes(halt)) setPulse((sent) => sent + 1);
    }));
    made.resume();
    return made.stop;
  }, []);

  const mayMove = () => !still && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function go(to: number, ms?: number) {
    touched.current = true;
    const from = dial.current?.goal() ?? 0;
    if (mayMove()) dial.current?.travel(to, ms ?? 700 + 2100 * Math.abs(to - from));
    else dial.current?.jump(to);
  }

  function drag(to: number) {
    touched.current = true;
    if (mayMove()) dial.current?.follow(to);
    else dial.current?.jump(to);
  }

  function letGo() {
    const goal = dial.current?.goal() ?? 0;
    const near = PLACES.find((place) => place !== goal && Math.abs(place - goal) < PULL);
    if (near !== undefined) go(near, 380);
  }

  const scrollPast = useScrollPast(
    () => ({ goal: dial.current?.goal() ?? 0, touched: touched.current }),
    (before) => {
      go(before.goal, 380);
      touched.current = before.touched;
    },
  );

  /** Up and down are warmer and colder, left and right follow the scale. */
  function onKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const goal = dial.current?.goal() ?? 0;
    const step = event.shiftKey ? 10 : 1;
    const by = (change: number) =>
      drag(placeOf(Math.round(temperatureAt(goal, degrees)) + change, degrees));
    const move: Record<string, () => void> = {
      ArrowRight: () => by(-step),
      ArrowDown: () => by(-step),
      ArrowLeft: () => by(step),
      ArrowUp: () => by(step),
      PageDown: () => go(PLACES.find((place) => place > goal + 0.001) ?? 1),
      PageUp: () => go(PLACES.findLast((place) => place < goal - 0.001) ?? 0),
      Home: () => go(0),
      End: () => go(1),
    };
    if (!move[event.key]) return;
    event.preventDefault();
    move[event.key]();
  }

  // The first time it is seen: down to the first stop, slowly.
  useEffect(() => {
    const node = scale.current;
    if (!node || still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let wait = 0;
    const seen = new IntersectionObserver(
      (entries) => {
        window.clearTimeout(wait);
        if (touched.current) seen.disconnect();
        else if (newest(entries).isIntersecting) {
          wait = window.setTimeout(() => {
            seen.disconnect();
            if (touched.current) return;
            touched.current = true;
            dial.current?.travel(PLACES[1], 3400);
          }, 700);
        }
      },
      { threshold: 0.9 },
    );
    seen.observe(node);
    return () => {
      window.clearTimeout(wait);
      seen.disconnect();
    };
  }, [still]);

  const temperature = Math.round(temperatureAt(at, degrees));
  const share = shares(at);
  // The words change half way from one stop to the next: each is true on both sides of its own.
  const [from, into] = between(at);
  const shown = into > 0.5 ? from + 1 : from;

  const held = Math.round(temperatureAt(bead, degrees));
  const [heldFrom, heldInto] = between(bead);
  const on = heldInto === 0 ? heldFrom : heldInto === 1 ? heldFrom + 1 : -1;
  const saying =
    on >= 0 ? stops[on].label.replace(/^./, (first) => first.toLowerCase()) : stops[heldFrom + 1].passing;

  // Light from above, less of it the further down. The water takes its own time to follow.
  const sea = useMemo(
    () => (
      <SeaScene
        tone="deep"
        sunX={0.5}
        sunLift={0.8 - shown * 0.24}
        pulse={pulse}
        pulseAt={{ x: 0.5, depth: 0.5 }}
        className={css.sea}
      />
    ),
    [shown, pulse],
  );

  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("on-deep", css.descent)}
      style={
        {
          "--at": at.toFixed(4),
          "--ratio": glass["stage-37"].width / glass["stage-37"].height,
        } as CSSProperties
      }
    >
      {sea}
      <div className={css.dark} aria-hidden="true" />

      <Container className="relative">
        <div className={css.instrument}>
          <div className={css.intro}>{children}</div>

          <ol className={css.stops}>
            {stops.map((stop, index) => (
              <li key={stop.id} className={css.stop} data-on={index === shown || undefined}>
                <div className={css.body} style={{ opacity: share[index].toFixed(3) }}>
                  <Body id={stop.id} />
                </div>
                <div className={css.words}>
                  <h3 className="font-serif text-[1.5rem] leading-[1.2] lg:text-[1.75rem]">
                    <span className={css.own}>{formatTemperature(stop.temperatureC)}&nbsp;°C </span>
                    {stop.title}
                  </h3>
                  <p className="mt-2.5 text-[1rem] leading-[1.5] text-pretty text-white/92 lg:mt-3 lg:text-[1.0625rem] lg:leading-[1.6]">
                    {stop.text}
                    <Marks marks={stop.marks} reachable={!live || index === shown} />
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {/* What the slider says aloud, for the eye. */}
          <div className={css.reading} aria-hidden="true">
            <p className="type-figure">
              {formatTemperature(temperature)}
              <span>°C</span>
            </p>
          </div>

          <div ref={scale} className={css.scale} style={{ "--bead-at": bead.toFixed(4) } as CSSProperties}>
            <div className={css.ticks}>
              <Ticks degrees={degrees} />
              <div className={css.passed}>
                <Ticks degrees={degrees} />
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={UNITS}
              step={1}
              value={Math.round(bead * UNITS)}
              aria-label={control}
              aria-valuetext={`${formatTemperature(held)}\u00a0°C, ${saying}`}
              className={css.slider}
              onChange={(event) => drag(Number(event.currentTarget.value) / UNITS)}
              onPointerDown={() => {
                scrollPast.onPointerDown();
                touched.current = true;
              }}
              onPointerCancel={scrollPast.onPointerCancel}
              onPointerUp={letGo}
              onKeyDown={onKey}
            />
            <ul className={css.labels}>
              {stops.map((stop, index) => (
                <li key={stop.id} style={{ "--place": PLACES[index] } as CSSProperties}>
                  <button
                    type="button"
                    aria-current={index === shown ? "step" : undefined}
                    onClick={() => go(PLACES[index])}
                  >
                    <span className="tabular block text-[0.9375rem] font-medium lg:text-[1.0625rem]">
                      {formatTemperature(stop.temperatureC)}&nbsp;°C
                    </span>
                    <span className="type-small mt-0.5 block max-lg:sr-only">{stop.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {after ? <div className={css.after}>{after}</div> : null}
        </div>
      </Container>
    </section>
  );
}

/** Citation marks as SourceMarks draws them, except that a stage nobody can see keeps its links out of the tab order. */
function Marks({ marks, reachable }: { marks: DescentStopShown["marks"]; reachable: boolean }) {
  if (marks.length === 0) return null;
  return (
    <sup className="tabular ml-1 font-sans text-[0.6875rem] font-medium whitespace-nowrap">
      {marks.map(({ id, number }, index) => (
        <span key={id}>
          {index > 0 ? " " : null}
          <Link
            href={`#source-${id}`}
            aria-label={`Source ${number}`}
            tabIndex={reachable ? undefined : -1}
            className="rounded-sm px-0.5 underline decoration-current/40 underline-offset-2 hover:decoration-current"
          >
            {number}
          </Link>
        </span>
      ))}
    </sup>
  );
}
