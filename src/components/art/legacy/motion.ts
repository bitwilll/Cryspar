import type { CSSProperties } from "react";
import { step } from "../primitives";

/**
 * Position in a drawing's arrival, for a part that sits inside a looping
 * group.
 *
 * `loop({ dur })` sets `--art-dur` on the group, and custom properties are
 * inherited, so a part inside it that draws or fades in would otherwise take
 * the loop's duration to arrive (a 60 second turn makes a 60 second line).
 * This puts the arrival back on its own default timing.
 */
export function arrive(index: number): CSSProperties {
  return { ...step(index), "--art-dur": "initial" } as CSSProperties;
}
