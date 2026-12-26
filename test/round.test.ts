import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { MOST, momentAt, roomAt, STEPS, stepAt } from "@/components/art/cell/round";
import { createTurning, type Turn } from "@/components/site/spudcell/turning";

/*
 * The cell's round on /science/spudcell: its shape at every moment
 * (round.ts), and what moves it along (turning.ts). The clock and the frames
 * of a browser are stood in for here.
 */

test("the round closes on itself, without a jump on the way", () => {
  const places = 2000;
  let before = momentAt(0, 0);
  for (let i = 1; i <= places; i++) {
    const moment = momentAt(i / places, 0);
    for (const which of [0, 1] as const) {
      const [was, is] = [before.bodies[which], moment.bodies[which]];
      // One that cannot be seen may be anywhere.
      if (was.seen && is.seen) assert.ok(Math.hypot(is.x - was.x, is.y - was.y, is.r - was.r) < 0.02, `body at ${i}`);
    }
    before = moment;
  }

  const [end, start] = [momentAt(1 - 1e-6, 0), momentAt(0, 0)];
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.01, `${a} is not ${b}`);
  near(end.bodies[0].x, start.bodies[0].x);
  near(end.bodies[0].y, start.bodies[0].y);
  near(end.bodies[0].r, start.bodies[0].r);
  near(roomAt(1 - 1e-6).x, roomAt(0).x);
});

test("no moment holds more than the glass can draw", () => {
  for (let i = 0; i <= 2000; i++) {
    const { food, rings, specks } = momentAt(i / 2000, i / 7);
    assert.ok(food.length <= MOST.food && rings.length <= MOST.rings && specks.length <= MOST.specks, `at ${i}`);
    for (const thing of [...food, ...rings, ...specks]) {
      assert.ok([thing.x, thing.y, thing.r, thing.seen].every(Number.isFinite), `at ${i}`);
    }
  }
});

test("it starts with seven rings and leaves with seven in each half", () => {
  const seen = (u: number) => momentAt(u, 0).rings.filter((ring) => ring.seen > 0.5 && ring.written > 0.5).length;
  assert.equal(seen(0), 7);
  assert.equal(seen(STEPS[3].shows), 14);
});

test("no food shows where the half that leaves still is", () => {
  for (let i = 0; i <= 2000; i++) {
    const { bodies, food } = momentAt(i / 2000, 0);
    const leaves = bodies[1];
    if (i / 2000 <= STEPS[3].from || leaves.seen === 0) continue;
    for (const { x, y, r } of food) {
      assert.ok(Math.hypot(x - leaves.x, y - leaves.y) > leaves.r + r + 0.1, `at ${i}`);
    }
  }
});

test("food fades in and melts, and is never there or gone at once", () => {
  // With room all around, and with no more than the cell needs.
  for (const left of [() => 9, (u: number) => roomAt(u).x]) {
    let before = momentAt(0, 0, left(0)).food;
    for (let i = 1; i <= 2000; i++) {
      const u = (i / 2000) % 1;
      const { food, bodies } = momentAt(u, 0, left(u));
      const seen = (from: typeof food, { x, y }: (typeof food)[number]) =>
        from.find((other) => Math.hypot(other.x - x, other.y - y) < 0.05)?.seen ?? 0;
      for (const bubble of food) {
        assert.ok(Math.abs(bubble.seen - seen(before, bubble)) < 0.1, `comes at ${i}`);
        assert.ok(bubble.x + bubble.r > -left(u), `where there is no room for it at ${i}`);
      }
      for (const bubble of before) {
        // Once it lies inside the cell nothing of it is left to see.
        const melted = Math.hypot(bubble.x, bubble.y) + bubble.r < bodies[0].r;
        assert.ok(melted || Math.abs(bubble.seen - seen(food, bubble)) < 0.1, `goes at ${i}`);
      }
      before = food;
    }
  }
});

test("every place belongs to one of the four steps, even one just outside the round", () => {
  assert.deepEqual([-0.001, 0, 0.2, 0.26, 0.45, 0.5, 0.7, 1].map(stepAt), [0, 0, 0, 1, 1, 2, 3, 3]);
  STEPS.forEach(({ shows }, index) => assert.equal(stepAt(shows), index));
});

/* ── What moves it ── */

let now = 0;
let next: ((now: number) => void) | null = null;
let turns: Turn[] = [];

Object.assign(globalThis, {
  requestAnimationFrame: (callback: (now: number) => void) => {
    next = callback;
    return 1;
  },
  cancelAnimationFrame: () => {
    next = null;
  },
});
performance.now = () => now;

/** Lets this much time pass, frame by frame. */
function pass(ms: number, frame = 16) {
  for (let spent = 0; spent < ms; spent += frame) {
    now += frame;
    const callback = next;
    next = null;
    callback?.(now);
  }
}

const at = () => turns.at(-1)?.u ?? 0;
const turning = () => createTurning((turn) => turns.push(turn));

beforeEach(() => {
  now = 1000;
  next = null;
  turns = [];
});

test("a first frame from just before the start does not take it out of the round", () => {
  const cell = turning();
  cell.wake(true);
  cell.run(true);
  // Browsers give a frame the time at which it began, and the motion may have been started after that.
  const callback = next;
  next = null;
  callback!(now - 6);
  pass(100);
  assert.ok(turns.every(({ u, step }) => u >= 0 && u < 1 && step! >= 0));
});

test("a round takes about half a minute and begins again", () => {
  const cell = turning();
  cell.wake(true);
  cell.run(true);
  pass(25_000);
  assert.ok(at() > 0.9);
  pass(2000);
  assert.ok(at() < 0.1);
  assert.ok(turns.every(({ u }) => u >= 0 && u < 1));
});

test("the way to a step always goes forward, also past the end", () => {
  const cell = turning();
  cell.wake(true);
  cell.jump(0.8);
  cell.travel(0.26);
  let moved = 0;
  let before = 0.8;
  for (let i = 0; i < 300; i++) {
    pass(16);
    const by = (at() - before + 1) % 1;
    assert.ok(by < 0.5, "it went backwards");
    moved += by;
    before = at();
  }
  assert.ok(Math.abs(at() - 0.26) < 1e-9);
  assert.ok(Math.abs(moved - 0.46) < 1e-6);
});

test("out of sight it waits, and goes on from there", () => {
  const cell = turning();
  cell.wake(true);
  cell.travel(0.6);
  pass(800);
  const there = at();
  cell.wake(false);
  pass(60_000);
  assert.equal(at(), there);
  cell.wake(true);
  pass(100);
  assert.ok(at() > there && at() < 0.55, "it leapt");
  pass(4000);
  assert.ok(Math.abs(at() - 0.6) < 1e-9);
});

test("it stays under a hand, and goes on when let go", () => {
  const cell = turning();
  cell.wake(true);
  cell.run(true);
  cell.follow(0.5, true);
  pass(3000);
  assert.equal(at(), 0.5);
  cell.letGo();
  pass(1000);
  assert.ok(at() > 0.5);
});

test("quick presses of a key add up", () => {
  const cell = turning();
  cell.wake(true);
  for (let i = 0; i < 5; i++) {
    cell.follow(cell.aim() + 0.01, false);
    pass(32);
  }
  pass(2000);
  assert.ok(Math.abs(at() - 0.05) < 1e-9);
  assert.equal(cell.aim(), at());
});
