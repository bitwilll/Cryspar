import type { GlassName } from "@/components/art/glass/Glass";
import type { TierId } from "@/content/types";

/** Each membership's piece of glass: one place under one sky, the whole globe, and a band that several share. */
export const TIER_GLASS: Record<TierId, GlassName> = {
  horizon: "tier-horizon",
  meridian: "tier-meridian",
  continuum: "tier-continuum",
};
