/** A round at its own pace, in seconds. Long enough to read each step while it happens. */
const ROUND = 26;

/** `u` is the place on the round, 0 to 1. `clock` is seconds of motion so far. `step` is how long the last frame took, in ms. */
export type Turn = { u: number; clock: number; step?: number };

const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

/**
 * What moves the cell round: its own pace, a hand, or a way to somewhere. The
 * round closes on itself, so a way to somewhere always goes forward: nothing
 * here divides backwards. `show` is told of every change.
 */
export function createTurning(show: (turn: Turn) => void) {
  let u = 0;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let running = false;
  let awake = false;
  let hand: { to: number; held: boolean } | null = null;
  /** `far` is always forward; `spent` counts only the time it was seen. */
  let way: { from: number; far: number; spent: number; ms: number } | null = null;

  function tick(now: number) {
    frame = 0;
    // A frame can be given a time a little before the moment that asked for it.
    const step = Math.max(0, now - last);
    // After a long pause it goes on from where it was, and does not leap.
    const passed = Math.min(step, 100);
    last = now;
    if (way) {
      way.spent += passed;
      const t = Math.min(1, way.spent / way.ms);
      u = (way.from + way.far * ease(t)) % 1;
      if (t === 1) way = null;
    } else if (hand) {
      u = mix(u, hand.to, 1 - Math.exp(-passed / 85));
      if (Math.abs(hand.to - u) < 0.0004) {
        u = hand.to;
        if (!hand.held) hand = null;
      }
    } else if (running) {
      u = (u + passed / 1000 / ROUND) % 1;
    } else {
      return;
    }
    clock += passed / 1000;
    show({ u, clock, step });
    go();
  }

  function go() {
    if (frame || !awake) return;
    if (!way && !hand && !running) return;
    frame = requestAnimationFrame(tick);
  }

  function start() {
    if (!frame) last = performance.now();
    go();
  }

  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  return {
    at: () => u,
    /** Where a hand is taking it, or else where it is. */
    aim: () => hand?.to ?? u,
    /** Whether it goes on by itself. */
    run(on: boolean) {
      running = on;
      start();
    },
    /** Whether anyone can see it. What is under way waits until they can again. */
    wake(on: boolean) {
      awake = on;
      if (on) start();
      else rest();
    },
    /** Under a hand it follows softly, for as long as it is held. */
    follow(to: number, held: boolean) {
      way = null;
      hand = { to, held };
      start();
    },
    letGo() {
      if (hand) hand.held = false;
    },
    /** To somewhere, slowly enough to watch. */
    travel(to: number) {
      hand = null;
      const far = (((to - u) % 1) + 1) % 1;
      if (far < 0.0005) return;
      way = { from: u, far, spent: 0, ms: 700 + 2400 * far };
      start();
    },
    /** Straight there. */
    jump(to: number) {
      hand = way = null;
      u = to;
      show({ u, clock });
    },
    /** Says once more where it is, to a cell that has only just arrived. */
    tell: () => show({ u, clock }),
    stop: rest,
  };
}

export type Turning = ReturnType<typeof createTurning>;
