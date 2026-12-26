"use client";

import { useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import { createSharpness } from "@/components/art/sharpness";
import { cn } from "@/lib/cn";
import { newest } from "@/lib/newest";
import { createGlass, type CellGlass } from "./glass";
import css from "./LiveCell.module.css";
import { momentAt, roomAt } from "./round";

export type CellHandle = {
  /** One moment of the round, 0 to 1. `clock` is in seconds; `step` is how long the last frame took, in ms, while it runs. */
  show: (u: number, clock: number, step?: number) => void;
};

/**
 * Keeps a canvas in `host` until it is stopped. The graphics start when the
 * place comes near the screen. The cell stands in the middle of `room`, as
 * large as fits, and the glass may drift past the edges of it.
 */
function startCell(host: HTMLElement, room: HTMLElement) {
  // Made here and not in the markup: a canvas whose graphics were released cannot be used again.
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  host.append(canvas);
  const sharpness = createSharpness(measure, giveUp);

  let glass: CellGlass | null = null;
  let starting = false;
  let stopped = false;
  let near = false;
  let last = { u: 0, clock: 0 };
  let place = { x: 0, y: 0, width: 0, height: 0 };
  let ratio = 1;

  function draw() {
    if (!glass || !place.width) return;
    const half = { x: place.width / 2, y: place.height / 2 };
    const needed = roomAt(last.u);
    const unit = Math.min(half.x / needed.x, half.y / needed.y);
    glass.draw(momentAt(last.u, last.clock, half.x / unit), {
      middle: { x: place.x + half.x, y: place.y + half.y },
      unit,
      clock: last.clock,
    });
    // Fades the canvas in, once there is something on it.
    host.dataset.drawn = "live";
  }

  function measure() {
    const { clientWidth: width, clientHeight: height } = host;
    place = { x: room.offsetLeft, y: room.offsetTop, width: room.offsetWidth, height: room.offsetHeight };
    ratio = window.devicePixelRatio;
    if (!glass || !width || !height) return;
    glass.resize(width, height, sharpness.scale(width, height));
    // A canvas is cleared when it is resized, so draw at once.
    draw();
  }

  async function begin() {
    if (glass || starting || stopped || !near) return;
    starting = true;
    const made = await createGlass(canvas);
    starting = false;
    if (stopped) made?.dispose();
    if (stopped) return;
    glass = made;
    // Where it cannot be drawn, the still pictures stand in for it.
    if (glass) measure();
    else host.dataset.drawn = "still";
  }

  /** Stuttering helps nobody, and holds up the rest of the page: the still pictures are better. */
  function giveUp() {
    approach.disconnect();
    glass?.dispose();
    glass = null;
    host.dataset.drawn = "still";
  }

  const size = new ResizeObserver(measure);
  size.observe(host);
  size.observe(room);

  const approach = new IntersectionObserver(
    (entries) => {
      near = newest(entries).isIntersecting;
      begin();
    },
    { rootMargin: "240px 0px" },
  );
  approach.observe(host);

  function onLost(event: Event) {
    event.preventDefault();
    glass = null;
    host.dataset.drawn = "still";
  }
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", begin);

  return {
    show(u: number, clock: number, step?: number) {
      last = { u, clock };
      // The window may have been moved to a finer screen.
      if (ratio !== window.devicePixelRatio) measure();
      else draw();
      if (glass && step) sharpness.watch(step);
    },
    stop() {
      stopped = true;
      size.disconnect();
      approach.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", begin);
      glass?.dispose();
      canvas.remove();
      delete host.dataset.drawn;
    },
  };
}

/**
 * The cell, live, wherever its handle says it is on its round. It has no
 * motion of its own. Give it the size of the place it may drift through with
 * `className`, and with `room` the part of it the cell should stand in.
 *
 * `label` is what is to be seen in it now. `children` are its still pictures,
 * for a browser that cannot draw it, for paper and for a page without scripts;
 * they stay hidden otherwise.
 */
export function LiveCell({
  ref,
  label,
  className,
  room,
  children,
}: {
  ref: Ref<CellHandle>;
  label: string;
  className?: string;
  room?: string;
  children: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const standing = useRef<HTMLDivElement>(null);
  const cell = useRef<ReturnType<typeof startCell> | null>(null);

  useEffect(() => {
    if (!host.current || !standing.current) return;
    const started = startCell(host.current, standing.current);
    cell.current = started;
    return () => {
      started.stop();
      cell.current = null;
    };
  }, []);

  useEffect(() => {
    host.current?.querySelector("canvas")?.setAttribute("aria-label", label);
  }, [label]);

  useImperativeHandle(ref, () => ({ show: (...moment) => cell.current?.show(...moment) }), []);

  return (
    <div ref={host} className={cn(css.cell, className)}>
      <div ref={standing} className={cn(css.room, room)} />
      <div className={css.stills}>{children}</div>
    </div>
  );
}
