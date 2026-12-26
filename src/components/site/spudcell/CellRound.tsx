"use client";

import Image, { type StaticImageData } from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { LiveCell, type CellHandle } from "@/components/art/cell/LiveCell";
import { STEPS, stepAt } from "@/components/art/cell/round";
import { useStill } from "@/lib/motion";
import { newest } from "@/lib/newest";
import { useScrollPast } from "@/lib/slide";
import css from "./CellRound.module.css";
import { createTurning, type Turning } from "./turning";

/** The slider counts in thousandths of a round. */
const UNITS = 1000;

export type RoundStep = {
  id: string;
  title: string;
  text: ReactNode;
  /** The moment that shows it best, and what is to be seen in it. */
  picture: StaticImageData;
  alt: string;
};

/**
 * One round in the life of the cell. It goes on by itself while it is on
 * screen, and can be stopped, or taken along by hand on the scale under it.
 * The scale has a stretch for each of the four steps, and the step's words
 * stand under its stretch, all of them always there to be read.
 *
 * Where nothing may move, each step is one picture. Without scripts, and on
 * paper, the four pictures stand over the four texts.
 *
 * `children` are the heading and its paragraph; `note` is the caption.
 */
export function CellRound({
  steps,
  control,
  play,
  pause,
  note,
  children,
}: {
  steps: ReadonlyArray<RoundStep>;
  /** The slider's name, and what the button does. */
  control: string;
  play: string;
  pause: string;
  note: ReactNode;
  children: ReactNode;
}) {
  const [at, setAt] = useState(0);
  const [running, setRunning] = useState(true);
  const [still] = useStill();

  const cell = useRef<CellHandle>(null);
  const scale = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const turning = useRef<Turning | null>(null);
  /** Whether a finger or the mouse is down on the scale. */
  const pressed = useRef(false);

  const mayMove = () => !still && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    // The page may be left and come back to: the round stays where it was.
    const made = (turning.current ??= createTurning(({ u, clock, step }) => {
      cell.current?.show(u, clock, step);
      scale.current?.style.setProperty("--at", u.toFixed(4));
      if (slider.current) slider.current.value = String(Math.round(u * UNITS));
      setAt(stepAt(u));
    }));
    // The cell is a new one each time the page is come back to, and has to be told where it is.
    made.tell();

    const node = scale.current;
    if (!node) return;
    let onScreen = false;
    const wake = () => made.wake(onScreen && !document.hidden);
    const seen = new IntersectionObserver((entries) => {
      onScreen = newest(entries).isIntersecting;
      wake();
    });
    seen.observe(node);
    document.addEventListener("visibilitychange", wake);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", wake);
      made.stop();
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      const moves = !still && !reduced.matches;
      turning.current?.run(running && moves);
      // Where nothing moves, it opens on the picture that shows the first step best.
      if (!moves && turning.current?.at() === 0) turning.current.jump(STEPS[0].shows);
    };
    settle();
    reduced.addEventListener("change", settle);
    return () => reduced.removeEventListener("change", settle);
  }, [running, still]);

  /** To a step: from its beginning if the round is going on, or else to the moment that shows it best. */
  function goTo(index: number) {
    const { from, shows } = STEPS[index];
    const to = running ? from + 0.002 : shows;
    const u = turning.current?.at() ?? 0;
    // Whoever has read on may have left the cell above the window.
    scale.current?.scrollIntoView({ block: "nearest", behavior: mayMove() ? "smooth" : "instant" });
    if (!mayMove()) turning.current?.jump(shows);
    // It is showing already, and forward from here would be all the way round: it stays where it is.
    else if (stepAt(u) === index && to <= u) turning.current?.follow(u, false);
    else turning.current?.travel(to);
  }

  function take(to: number, held: boolean) {
    if (mayMove()) turning.current?.follow(to, held);
    else turning.current?.jump(to);
  }

  function letGo() {
    pressed.current = false;
    turning.current?.letGo();
  }

  /** By the keyboard it stops first, so that what was looked for does not run away. */
  function onKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // From where the last key was taking it, so that quick presses add up.
    const u = turning.current?.aim() ?? 0;
    const by = (change: number) => take(Math.min(0.999, Math.max(0, u + change)), false);
    const small = event.shiftKey ? 0.05 : 0.01;
    const moves: Record<string, () => void> = {
      ArrowRight: () => by(small),
      ArrowUp: () => by(small),
      ArrowLeft: () => by(-small),
      ArrowDown: () => by(-small),
      PageUp: () => take(STEPS[Math.min(stepAt(u) + 1, STEPS.length - 1)].shows, false),
      PageDown: () => take(STEPS[Math.max(stepAt(u) - 1, 0)].shows, false),
      Home: () => take(0, false),
      End: () => take(0.999, false),
    };
    if (!moves[event.key]) return;
    event.preventDefault();
    setRunning(false);
    moves[event.key]();
  }

  const scrollPast = useScrollPast(
    () => turning.current?.at() ?? 0,
    (before) => take(before, false),
  );

  return (
    <div className={css.round}>
      <div className={css.intro}>{children}</div>

      <LiveCell ref={cell} label={steps[at].alt} className={css.stage} room={css.room}>
        {steps.map(({ id, picture, alt }, index) => (
          <Image
            key={id}
            src={picture}
            alt={alt}
            sizes="(min-width: 64rem) 60rem, 100vw"
            data-on={index === at || undefined}
            className={css.picture}
          />
        ))}
      </LiveCell>

      <div className={css.controls}>
        <button
          type="button"
          onClick={() => setRunning(!running)}
          aria-label={running ? pause : play}
          className={css.play}
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {running ? <path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" /> : <path d="M4.5 2.8v10.4L13 8z" />}
          </svg>
        </button>
        <div ref={scale} className={css.scale}>
          <div className={css.track} aria-hidden="true">
            {STEPS.map(({ from }, index) => (
              <span
                key={from}
                style={{ "--from": from, "--to": STEPS[index + 1]?.from ?? 1 } as CSSProperties}
              />
            ))}
          </div>
          <input
            ref={slider}
            type="range"
            min={0}
            max={UNITS}
            // No step: VoiceOver would move it by that much, a thousandth, and moves it by a twentieth without.
            defaultValue={0}
            aria-label={control}
            aria-valuetext={steps[at].title}
            className={css.slider}
            // Not every change comes from a hand that will let go: VoiceOver sets the value, and Firefox does
            // so once more after the mouse is up.
            onChange={({ currentTarget }) =>
              take(Math.min(0.999, Number(currentTarget.value) / UNITS), pressed.current)
            }
            onPointerDown={(event) => {
              scrollPast.onPointerDown();
              // A press that opens a menu may never be said to end.
              pressed.current = event.button === 0 && !event.ctrlKey;
              if (pressed.current) take(turning.current?.at() ?? 0, true);
            }}
            onPointerCancel={() => {
              scrollPast.onPointerCancel();
              letGo();
            }}
            onPointerUp={letGo}
            onKeyDown={onKey}
          />
          <span className={css.bead} aria-hidden="true" />
        </div>
      </div>

      <ol className={css.steps}>
        {steps.map(({ id, title, text }, index) => (
          <li key={id} data-on={index === at || undefined}>
            <h3>
              <button type="button" aria-current={index === at ? "step" : undefined} onClick={() => goTo(index)}>
                {title}
              </button>
            </h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>

      <div className={css.note}>{note}</div>
    </div>
  );
}
