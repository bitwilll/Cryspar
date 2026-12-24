import { lights } from "@/components/account/lights";
import type { SeaPoint } from "@/components/art/sea/LiveSea";

/** Where the sun stands over the overview, from the left edge of the scene (0) to the right (1). */
export const SUN = 0.77;

/**
 * A member's lights on the overview, in the order of onboarding. They lie
 * closer together here, all on the near side of the sun: on its bright path
 * across the water a light cannot be seen, and someone may count them.
 */
export function placed(count: number): SeaPoint[] {
  return lights(count).map(({ x, depth }) => ({ x: 0.03 + 0.62 * x, depth }));
}
