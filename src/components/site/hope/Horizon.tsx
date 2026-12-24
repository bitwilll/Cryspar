"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Container } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useScrollPast } from "@/lib/slide";
import css from "./Horizon.module.css";

export type HorizonStop = { id: string; year: number; stop: string; was: string };

/**
 * The night over the water at each stop, 1 to 0. Day breaks between the sixth
 * and the seventh, quickly, so that no resting place is ever half dark: the
 * words are white before it and deep blue after.
 */
const NIGHT = [1, 0.985, 0.965, 0.94, 0.91, 0.87, 0, 0];
const LIFT = [-0.17, -0.16, -0.145, -0.125, -0.1, -0.06, 0.34, 0.8];
const WARMTH = [0.1, 0.12, 0.15, 0.18, 0.22, 0.3, 0.4, 0.85];
const DAYBREAK = 5.5;

function between(values: number[], at: number) {
  const from = Math.min(Math.floor(at), values.length - 2);
  return values[from] + (values[from + 1] - values[from]) * (at - from);
}

function nightAt(at: number) {
  if (at <= 5) return between(NIGHT, at);
  // Held to the last, and over within a third of a step.
  const break_ = Math.min(1, Math.max(0, (at - DAYBREAK + 0.16) / 0.32));
  return NIGHT[5] * (1 - break_ * break_ * (3 - 2 * break_));
}

/** The same few stars every night, and none among the words. */
const STARS = Array.from({ length: 110 }, (_, index) => {
  const roll = (salt: number) => {
    const value = Math.sin((index + 1) * salt) * 43758.5453;
    return value - Math.floor(value);
  };
  return {
    x: roll(12.9898) * 1440,
    // Fewer towards the horizon, where the air is.
    y: roll(78.233) ** 1.35 * 520,
    r: 0.55 + roll(39.425) ** 3 * 1.05,
    glow: 0.35 + roll(94.673) * 0.6,
  };
}).filter(({ x, y }) => x < 110 || x > 740 || y > 250);

/**
 * The end, moving. The horizon is a line of light that can be travelled from
 * 1947 to 2025, by hand, by keyboard or by the years written under it: the
 * year stands on it, very large, the light goes along it, and night turns to
 * morning on the way. The words for each year lie in the water.
 *
 * Without scripts the eight moments follow one another in the dark water, each
 * with its year.
 */
export function Horizon({
  id,
  title,
  lede,
  control,
  stops,
  children,
}: {
  id: string;
  title: string;
  lede: string;
  control: string;
  stops: HorizonStop[];
  /** One panel for each stop, in the same order. */
  children: ReactNode[];
}) {
  const last = stops.length - 1;
  const stage = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const water = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [pace, setPace] = useState<"glide" | "hand" | "settle">("glide");
  // Where the line of stops lies across the scene, and how deep the water is. Measured, with a good guess to begin with.
  const [place, setPlace] = useState<{ left: number; width: number; sea?: number }>({
    left: 0.113,
    width: 0.7,
  });

  useEffect(() => {
    const [scene, line, sea] = [stage.current, rail.current, water.current];
    if (!scene || !line || !sea) return;
    const measure = () => {
      const whole = scene.getBoundingClientRect();
      const part = line.getBoundingClientRect();
      if (!whole.width || !part.width) return;
      setPlace({
        left: (part.left - whole.left) / whole.width,
        width: part.width / whole.width,
        sea: sea.offsetHeight,
      });
    };
    const size = new ResizeObserver(measure);
    size.observe(scene);
    size.observe(sea);
    return () => size.disconnect();
  }, []);

  const now = Math.round(at);
  const x = place.left + (place.width * at) / last;
  const year = Math.round(
    between(
      stops.map((stop) => stop.year),
      at,
    ),
  );

  function go(index: number) {
    setPace("glide");
    setAt(Math.min(last, Math.max(0, index)));
  }

  function letGo() {
    setPace("settle");
    setAt((held) => Math.round(held));
  }

  const scrollPast = useScrollPast(() => now, go);

  function onKey(event: KeyboardEvent) {
    const next = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      PageUp: now + 2,
      PageDown: now - 2,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }

  /* A hand drawn across the year, or a thumb across the words, moves the light with it. */
  const hold = useRef<{ x: number; y: number; at: number; moved: boolean } | null>(null);

  function onDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || (event.target as Element).closest("a, button, input")) return;
    // Words can be selected with a mouse; only a thumb drags them.
    if (event.pointerType === "mouse" && !(event.target as Element).closest("[data-hand]")) return;
    hold.current = { x: event.clientX, y: event.clientY, at, moved: false };
  }

  function onMove(event: PointerEvent<HTMLElement>) {
    const held = hold.current;
    const line = rail.current;
    if (!held || !line) return;
    const across = event.clientX - held.x;
    if (!held.moved) {
      if (Math.abs(across) < 6 || Math.abs(across) < Math.abs(event.clientY - held.y)) return;
      held.moved = true;
      setPace("hand");
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    // On a phone one swipe is about one step; with a mouse the light stays under the hand.
    const step = event.pointerType === "mouse" ? line.offsetWidth / last : 150;
    setAt(Math.min(last, Math.max(0, held.at + across / step)));
  }

  function onUp() {
    if (hold.current?.moved) letGo();
    hold.current = null;
  }

  return (
    <section
      ref={stage}
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(css.stage, now <= 5 && "on-deep")}
      data-day={now > 5 || undefined}
      data-pace={pace}
      style={
        {
          "--x": x,
          "--at": at / last,
          "--night": nightAt(at),
          "--hope-year": year,
          ...(place.sea && { "--sea-h": `${place.sea}px` }),
        } as CSSProperties
      }
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <SeaScene
        className={css.scene}
        sunX={x}
        sunLift={between(LIFT, at)}
        warmth={between(WARMTH, at)}
        birds={now > 5}
        pulse={now}
        pulseAt={{ x, depth: 0.06 }}
      />
      <div aria-hidden="true" className={css.night}>
        <div className={css.air} />
        <div className={css.deep} />
        <svg className={css.stars} viewBox="0 0 1440 520" preserveAspectRatio="xMidYMin slice">
          {STARS.map((star, index) => (
            <circle key={index} cx={star.x.toFixed(1)} cy={star.y.toFixed(1)} r={star.r.toFixed(2)} opacity={star.glow.toFixed(2)} />
          ))}
        </svg>
      </div>
      <div aria-hidden="true" className={css.haze} />
      <div aria-hidden="true" className={css.line}>
        <span />
      </div>

      <Container className={css.frame}>
        <div className={css.head}>
          <h2 id={`${id}-title`} className="type-h2">
            {title}
          </h2>
          <p className={cn("type-lede", css.lede)}>{lede}</p>
        </div>

        <div className={css.sky} data-hand="">
          <p aria-hidden="true" className={css.year}>
            <span className={css.digits} />
          </p>
        </div>

        <div ref={water} className={css.water}>
          <p aria-hidden="true" className={cn(css.year, css.mirror)}>
            <span className={css.digits} />
          </p>
          <div ref={rail} className={css.rail}>
            <input
              type="range"
              min={0}
              max={last}
              step={0.001}
              value={at}
              aria-label={control}
              aria-valuetext={`${stops[now].year}. ${stops[now].was}`}
              className={css.slider}
              onChange={(event) => {
                const next = Number(event.currentTarget.value);
                // A press on the line, away from the light, sends it there; a drag keeps it under the hand.
                setPace(Math.abs(next - at) > 0.6 ? "glide" : "hand");
                setAt(next);
              }}
              onPointerUp={letGo}
              onKeyDown={onKey}
              {...scrollPast}
            />
            <span aria-hidden="true" className={css.ring}>
              <svg viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="21" />
                <path d="M5.5 27 .5 32l5 5M58.5 27l5 5-5 5" />
                <circle cx="32" cy="32" r="6" />
              </svg>
            </span>
          </div>
          <ol className={css.stops}>
            {stops.map((stop, index) => (
              <li key={stop.id}>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-current={index === now ? "step" : undefined}
                  data-passed={index <= at + 0.001 || undefined}
                  onClick={() => go(index)}
                >
                  <span className={css.stopYear}>{stop.year}</span>
                  <span className={css.stopName}>{stop.stop}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className={css.panels}>
            {children.map((panel, index) => (
              <div key={stops[index].id} className={css.panel} data-on={index === now || undefined}>
                {panel}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
