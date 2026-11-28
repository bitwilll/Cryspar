import type { CSSProperties } from "react";
import { step } from "../primitives";

/**
 * `step()` with the arrival's own duration, in seconds.
 *
 * Needed for any arrival that sits inside a looping group: a loop's
 * `--art-dur` (set by `loop()`) is inherited by everything inside the group,
 * and the arrival classes read the same variable. Without its own duration, a
 * line inside a 40-second drift would take 40 seconds to draw. Also used to
 * make a late part of an arrival shorter, so the whole stays near 2.5 seconds.
 */
export function arrive(index: number, seconds = 1.4): CSSProperties {
  return { ...step(index), "--art-dur": `${seconds}s` } as CSSProperties;
}
