/** Never more canvas pixels than this. */
const MOST_PIXELS = 2_200_000;
/** What a live picture falls back to, in order, on a machine that cannot keep up. */
const LEVELS = [1, 0.8, 0.62, 0.48];

/** A stretch of frames, or as much of it as fits in this time (ms), so that a slow machine is not kept waiting. */
type Stretch = { frames: number; ms: number };
/** Right after a start or a change, when nothing counts yet. */
const SETTLING: Stretch = { frames: 20, ms: 1500 };
/** What it goes by. */
const JUDGING: Stretch = { frames: 45, ms: 1500 };

/**
 * How finely a live picture is drawn. It lowers the resolution when frames
 * take longer than 20 ms, unless that turns out not to help, and says so
 * through `changed`. Where even the coarsest picture takes longer than 50 ms,
 * it says so once, through `hopeless`.
 */
export function createSharpness(changed: () => void, hopeless?: () => void) {
  let level = 0;
  let before = 0;
  let slowest = 0;
  let settled = false;

  let stretch = SETTLING;
  let frames = 0;
  let waited = 0;
  let long = false;

  function move(to: number) {
    before = level;
    level = to;
    changed();
  }

  return {
    /** Canvas pixels to a CSS pixel, for a picture of this size. */
    scale(width: number, height: number) {
      const ratio = window.devicePixelRatio || 1;
      return Math.min(ratio, 2, Math.sqrt(MOST_PIXELS / (width * height))) * LEVELS[level];
    },

    /** Tell it how long each frame took, in ms. */
    watch(step: number) {
      if (settled) return;
      // One long gap is a page that was busy, or away. One after another, they are a machine that cannot keep up.
      const alone = step > 250 && !long;
      long = step > 250;
      if (alone) return;

      frames += 1;
      waited += step;
      if (frames < stretch.frames && waited < stretch.ms) return;
      const mean = waited / frames;
      const judged = stretch === JUDGING;
      stretch = judged ? SETTLING : JUDGING;
      frames = waited = 0;
      if (!judged) return;

      const last = LEVELS.length - 1;
      if (mean <= 20) {
        slowest = 0;
      } else if (slowest && mean > slowest * 0.92 && mean <= 50) {
        // Fewer pixels were no faster: the screen itself is slow, so give the sharpness back.
        settled = true;
        move(before);
      } else if (level < last) {
        slowest = mean;
        // Far too slow need not try every size on the way.
        move(mean > 50 ? last : level + 1);
      } else if (mean > 50) {
        settled = true;
        hopeless?.();
      }
    },
  };
}
