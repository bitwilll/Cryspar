"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useStill } from "@/lib/motion";
import { createWater, type SeaTone, type Water } from "./water";

/** A place on the water: `x` from left to right, `depth` from the horizon (0) to the viewer (1). */
export type SeaPoint = { x: number; depth: number };

/** An image standing on the horizon. CSS pixels, relative to the water; `x` is its centre. */
export type SeaStanding = { src: string; x: number; width: number; height: number };

export type LiveSeaProps = {
  className?: string;
  /** "dawn" for the pale page. "deep" for the dark sections: the same water from below, light coming down. */
  tone?: SeaTone;
  /** Where the sun stands across the water, 0 to 1. */
  sunX?: number;
  /** From below the horizon (-0.2) to risen (1). The light moves there smoothly when it changes. */
  sunLift?: number;
  /** How warm the light is, 0 (first light) to 1 (sunrise). */
  warmth?: number;
  /** Small steady lights lying on the water. One that is added fades in. */
  lights?: ReadonlyArray<SeaPoint>;
  /** Images standing on the horizon, to be mirrored. */
  standing?: ReadonlyArray<SeaStanding>;
  /** Whether a pointer moving over the water leaves rings. */
  ripples?: boolean;
  /** Change this number to send one ring out over the water. */
  pulse?: number;
  /** Where that ring starts. By default from the light added last, or from the middle of the water. */
  pulseAt?: SeaPoint;
};

type Wanted = Required<
  Pick<LiveSeaProps, "sunX" | "sunLift" | "warmth" | "lights" | "standing" | "ripples">
> & { still: boolean };

type Sea = {
  show: (wanted: Wanted) => void;
  pulse: (from?: SeaPoint) => void;
  stop: () => void;
};

/** Never more canvas pixels than this. */
const MOST_PIXELS = 2_200_000;
/** What the sheet falls back to, in order, on a machine that cannot keep up. */
const SHARPNESS = [1, 0.8, 0.62, 0.48];

const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The sun's centre above the horizon for a given lift, in radii. The stylesheet has the same line. */
const sunHeight = (lift: number) => 3.1 * lift - 0.53;

/**
 * Runs one sheet of water inside `host` until it is stopped. It starts the
 * graphics only when the sheet comes near the screen, and draws only while it
 * is on screen, the tab is open and the page has not been stilled. When it may
 * not move it still draws one frame for every change.
 */
function startSea(host: HTMLElement, tone: SeaTone): Sea {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Made here and not in the markup: a canvas whose graphics were released cannot be used again.
  const canvas = document.createElement("canvas");
  host.append(canvas);

  let water: Water | null = null;
  let starting = false;
  let stopped = false;
  let wanted: Wanted | null = null;
  let near = false;
  let onScreen = false;
  let frame = 0;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let sunRadius = 50;

  let clock = 40;
  let drawnAt = 0;

  /* ── What is on the water now, on its way to what is wanted ── */

  const sun = { x: 0.66, lift: 0.3, warmth: 0.3 };
  let sunFrom = { ...sun };
  let sunSince: number | null = null;
  let sunMove = 2400;
  let lights: Array<SeaPoint & { glow: number; leaving: boolean }> = [];
  let rings: Array<{ x: number; y: number; born: number; kind: "touch" | "pulse" }> = [];
  const pictures = new Map<string, { image: HTMLImageElement; shown: number }>();
  let atlas = "";

  const mayMove = () => onScreen && !document.hidden && !reduced.matches && !wanted?.still;

  /** One step toward what is wanted. With no motion allowed, `step` is Infinity: straight there. */
  function settle(now: number, step: number) {
    if (!wanted) return;
    if (sunSince !== null) {
      const at = step === Infinity ? 1 : clamp((now - sunSince) / sunMove, 0, 1);
      const eased = 1 - (1 - at) ** 3;
      sun.x = mix(sunFrom.x, wanted.sunX, eased);
      sun.lift = mix(sunFrom.lift, wanted.sunLift, eased);
      sun.warmth = mix(sunFrom.warmth, wanted.warmth, eased);
      if (at === 1) sunSince = null;
    }
    const closer = 1 - Math.exp(-step / 650);
    for (const light of lights) light.glow = mix(light.glow, light.leaving ? 0 : 1, closer);
    lights = lights.filter((light) => !light.leaving || light.glow > 0.01);
    for (const picture of pictures.values()) {
      if (picture.image.complete && picture.image.naturalWidth) picture.shown = mix(picture.shown, 1, closer);
    }
    rings = step === Infinity ? [] : rings.filter((ring) => now - ring.born < RING[ring.kind].life);
  }

  function draw(now: number) {
    if (!water || !wanted || !width) return;
    water.draw({
      clock,
      sun: { x: sun.x * width, y: sunRadius * sunHeight(sun.lift), r: sunRadius, warmth: sun.warmth },
      lights: lights.map(({ x, depth, glow }) => ({
        x: x * width,
        y: depth * height,
        r: 1.9 + 2.6 * depth,
        glow,
      })),
      rings: rings.map(({ x, y, born, kind }) => {
        const age = now - born;
        const { life, speed, size, strength } = RING[kind];
        return {
          x,
          y,
          radius: (age / 1000) * speed,
          size,
          strength: strength * Math.min(1, age / 220) * (1 - age / life) ** 1.6,
        };
      }),
      standing: wanted.standing.map(({ src, x, width: wide, height: tall }) => ({
        x,
        width: wide,
        height: tall,
        shown: pictures.get(src)?.shown ?? 0,
      })),
    });
    // Fades the canvas in over the still picture beneath it.
    host.dataset.live = "";
  }

  /* ── Size and sharpness ── */

  let sharpness = 0;
  let settled = false;
  let slowest = 0;
  let waited = 0;
  let count = -20;

  function measure() {
    width = host.clientWidth;
    height = host.clientHeight;
    ratio = window.devicePixelRatio || 1;
    const radius = parseFloat(getComputedStyle(host).getPropertyValue("--sun-r"));
    sunRadius = radius || clamp(width * 0.04, 30, 60);
    if (!water || !width || !height) return;
    const fits = Math.min(ratio, 2, Math.sqrt(MOST_PIXELS / (width * height)));
    water.resize(width, height, fits * SHARPNESS[sharpness]);
    // A canvas is cleared when it is resized, so draw at once.
    draw(performance.now());
  }

  /** Lowers the resolution when frames take longer than 20 ms, unless that turns out not to help. */
  function watch(step: number) {
    if (settled || step > 250) return;
    count += 1;
    if (count <= 0) return;
    waited += step;
    if (count < 45) return;
    const mean = waited / count;
    waited = 0;
    count = -8;
    if (mean <= 20) {
      slowest = 0;
    } else if (slowest && mean > slowest * 0.92) {
      // A smaller sheet was no faster: the screen itself is slow, so give the sharpness back.
      settled = true;
      sharpness -= 1;
      measure();
    } else if (sharpness < SHARPNESS.length - 1) {
      slowest = mean;
      sharpness += 1;
      measure();
    }
  }

  /* ── Drawing ── */

  function tick(now: number) {
    frame = 0;
    if (!mayMove()) {
      drawnAt = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
    const step = drawnAt ? now - drawnAt : 16;
    // Sixty frames a second are plenty for still water, also on faster screens.
    if (step < 12) return;
    drawnAt = now;
    clock += Math.min(step, 100) / 1000;
    if (ratio !== window.devicePixelRatio) measure();
    settle(now, step);
    draw(now);
    watch(step);
  }

  /** Starts moving again, or draws the one frame that is needed. */
  function wake() {
    if (!water) return;
    if (mayMove()) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else if (onScreen || near) {
      const now = performance.now();
      if (reduced.matches || wanted?.still) settle(now, Infinity);
      draw(now);
    }
  }

  async function begin() {
    if (water || starting || stopped || !near) return;
    starting = true;
    const made = await createWater(canvas, tone);
    starting = false;
    if (stopped) made?.dispose();
    if (stopped || !made) return;
    water = made;
    atlas = "";
    placePictures();
    measure();
    wake();
  }

  /* ── The pictures of what stands on the horizon ── */

  function placePictures() {
    if (!wanted) return;
    const sources = wanted.standing.map(({ src }) => src);
    for (const src of sources) {
      if (pictures.has(src)) continue;
      const image = new Image();
      pictures.set(src, { image, shown: 0 });
      image.onload = () => {
        placePictures();
        wake();
      };
      image.src = src;
    }
    const ready = sources.filter((src) => pictures.get(src)?.image.naturalWidth);
    const key = sources.map((src) => (ready.includes(src) ? src : "")).join("|");
    if (!water || !ready.length || key === atlas) return;
    atlas = key;
    water.stand(sources.map((src) => (ready.includes(src) ? (pictures.get(src)?.image ?? null) : null)));
  }

  /* ── Rings under a moving finger or pointer ── */

  let trail: { x: number; y: number; at: number; clientX: number; clientY: number } | null = null;
  let scrolledAt = -Infinity;

  function onPointer(event: PointerEvent) {
    if (!wanted?.ripples || tone === "deep" || !frame) return;
    // A page that scrolls under a pointer at rest is not a pointer moving over water.
    if (event.timeStamp - scrolledAt < 200) {
      trail = null;
      return;
    }
    const box = host.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (x < 0 || x > box.width || y < box.height * 0.06 || y > box.height * 0.92) {
      trail = null;
      return;
    }
    if (event.type === "pointerdown" || !trail) {
      trail = { x, y, at: event.timeStamp, clientX: event.clientX, clientY: event.clientY };
      return;
    }
    const across = Math.abs(x - trail.x);
    const along = Math.abs(y - trail.y);
    // A finger drawn mostly up or down is about to scroll the page.
    if (event.pointerType === "touch" && along > across * 0.7) return;
    if (across + along * 2 < 90 || event.timeStamp - trail.at < 380) return;
    trail = { x, y, at: event.timeStamp, clientX: event.clientX, clientY: event.clientY };
    if (rings.filter((ring) => ring.kind === "touch").length < 3) {
      rings.push({ x, y, born: performance.now(), kind: "touch" });
    }
  }

  function onScroll(event: Event) {
    scrolledAt = event.timeStamp;
    trail = null;
  }

  /* ── When it may run ── */

  const size = new ResizeObserver(() => {
    measure();
    wake();
  });
  size.observe(host);

  const approach = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      begin();
    },
    { rootMargin: "240px 0px" },
  );
  approach.observe(host);

  const arrival = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    wake();
  });
  arrival.observe(host);

  function onLost(event: Event) {
    event.preventDefault();
    water = null;
    delete host.dataset.live;
  }

  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", begin);
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true, capture: true });

  return {
    show(next) {
      const first = !wanted;
      const moved =
        next.sunX !== wanted?.sunX || next.sunLift !== wanted?.sunLift || next.warmth !== wanted?.warmth;
      // A sheet that was off screen is behind: let it arrive before it sets out again.
      settle(performance.now(), 0);
      wanted = next;
      if (first) {
        Object.assign(sun, { x: next.sunX, lift: next.sunLift, warmth: next.warmth });
      } else if (moved) {
        sunFrom = { ...sun };
        sunSince = performance.now();
        sunMove = (parseFloat(getComputedStyle(host).getPropertyValue("--sun-move")) || 2.4) * 1000;
      }
      for (const light of lights) {
        light.leaving = !next.lights.some(({ x, depth }) => x === light.x && depth === light.depth);
      }
      for (const { x, depth } of next.lights) {
        if (!lights.some((light) => light.x === x && light.depth === depth)) {
          lights.push({ x, depth, glow: 0, leaving: false });
        }
      }
      placePictures();
      wake();
    },

    pulse(from) {
      if (!frame) return;
      const last = lights.findLast((light) => !light.leaving);
      const { x, depth } = from ?? last ?? { x: 0.5, depth: 0.45 };
      rings = [
        ...rings.slice(-6),
        { x: x * width, y: depth * height, born: performance.now(), kind: "pulse" },
      ];
    },

    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      approach.disconnect();
      arrival.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", begin);
      document.removeEventListener("visibilitychange", wake);
      reduced.removeEventListener("change", wake);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll, { capture: true });
      water?.dispose();
      canvas.remove();
      delete host.dataset.live;
    },
  };
}

/** How a ring runs: its life in ms, its speed and crest in CSS pixels, and how steep it is. */
const RING = {
  touch: { life: 3600, speed: 54, size: 38, strength: 0.1 },
  pulse: { life: 5600, speed: 104, size: 62, strength: 0.085 },
} as const;

const NONE: [] = [];

/**
 * One calm sheet of live water, from the horizon (its top edge) to the viewer
 * (its bottom edge, where it fades into the page). It mirrors the sky above
 * it, the low sun, and whatever stands on the horizon, broken softly by slow
 * ripples.
 *
 * Size it with `className`; it fills what it is given. It is decoration: it is
 * hidden from assistive technology and never takes a pointer from what lies
 * over it. The still picture beneath the canvas (.live-sea in globals.css) is
 * the first paint, and stays wherever the water cannot be drawn. The water
 * rests with the site's pause control, with reduced motion, off screen and in
 * a hidden tab.
 *
 * The sun's size and the time it takes to move come from the custom properties
 * --sun-r and --sun-move, so that the sun in the sky and its light on the water
 * agree.
 */
export function LiveSea({
  className,
  tone = "dawn",
  sunX = 0.66,
  sunLift = 0.3,
  warmth = 0.3,
  lights = NONE,
  standing = NONE,
  ripples = true,
  pulse,
  pulseAt,
}: LiveSeaProps) {
  const host = useRef<HTMLDivElement>(null);
  const sea = useRef<Sea | null>(null);
  const [still] = useStill();

  useEffect(() => {
    if (!host.current) return;
    const started = startSea(host.current, tone);
    sea.current = started;
    return () => {
      started.stop();
      sea.current = null;
    };
  }, [tone]);

  useEffect(() => {
    sea.current?.show({ sunX, sunLift, warmth, lights, standing, ripples, still });
  }, [tone, sunX, sunLift, warmth, lights, standing, ripples, still]);

  const lastPulse = useRef(pulse);
  useEffect(() => {
    if (pulse === lastPulse.current) return;
    lastPulse.current = pulse;
    sea.current?.pulse(pulseAt);
  }, [pulse, pulseAt]);

  return (
    <div
      ref={host}
      aria-hidden="true"
      data-tone={tone}
      className={cn("live-sea", className)}
      style={{ "--sea-sun-x": `${sunX * 100}%`, "--sea-sun-lift": sunLift } as CSSProperties}
    />
  );
}
