import assert from "node:assert/strict";
import { test } from "node:test";
import { createSharpness } from "@/components/art/sharpness";

/*
 * How a live picture deals with a machine that cannot keep up
 * (sharpness.ts). The machine is made up here: how long a frame takes on it
 * goes by how many pixels the picture has.
 */

Object.assign(globalThis, { window: { devicePixelRatio: 2 } });

/** Draws for this long, and tells what became of the picture and when, in seconds. */
function draw(seconds: number, frame: (pixels: number, spent: number) => number) {
  const story: Array<{ at: number; pixels: number | "still" }> = [];
  let spent = 0;
  let stopped = false;
  const tell = (pixels: number | "still") => story.push({ at: spent / 1000, pixels });
  const sharpness = createSharpness(
    () => tell(sharpness.scale(400, 350)),
    () => {
      stopped = true;
      tell("still");
    },
  );
  while (spent < seconds * 1000 && !stopped) {
    const step = frame(sharpness.scale(400, 350), spent);
    spent += step;
    sharpness.watch(step);
  }
  return story;
}

test("a machine that keeps up keeps its sharp picture, also after a page that was busy", () => {
  assert.deepEqual(draw(60, () => 16.7), []);
  assert.deepEqual(draw(60, (_, spent) => (spent < 1000 ? 80 : 16.7)), []);
  assert.deepEqual(draw(60, (_, spent) => (spent % 5000 < 17 ? 900 : 16.7)), []);
});

test("one that is a little too slow is given fewer pixels, until it keeps up", () => {
  const story = draw(60, (pixels) => Math.max(16.7, 26 * (pixels / 2) ** 2));
  assert.deepEqual(story.map(({ pixels }) => pixels), [1.6]);
  assert.ok(story[0].at < 2.5, `only after ${story[0].at} s`);
});

test("a screen that is slow by itself keeps its sharp picture", () => {
  const story = draw(60, () => 33.3);
  assert.deepEqual(story.map(({ pixels }) => pixels), [1.6, 2]);
});

test("one that is far too slow gets the smallest picture at once, and the still ones if that is no use", () => {
  const helped = draw(60, (pixels) => 100 * (pixels / 2) ** 2);
  assert.deepEqual(helped.map(({ pixels }) => pixels), [0.96]);
  assert.ok(helped[0].at < 4, `only after ${helped[0].at} s`);

  for (const frame of [180, 400]) {
    const lost = draw(60, () => frame);
    assert.deepEqual(lost.map(({ pixels }) => pixels), [0.96, "still"]);
    assert.ok(lost[1].at < 9, `only after ${lost[1].at} s`);
  }
});
