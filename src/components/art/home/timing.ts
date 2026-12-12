import type { CSSProperties } from "react";
import { step } from "../primitives";

/**
 * An arrival position with its own length, in seconds (1.4 by default).
 *
 * Kept for the drawings written before `step(index, seconds)` existed; it now
 * simply calls it. New drawings should call `step(index, seconds)` directly.
 * Giving a part its own length is still how a late part of an arrival is kept
 * short, so the whole stays near 2.5 seconds.
 */
export function arrive(index: number, seconds = 1.4): CSSProperties {
  return step(index, seconds);
}
