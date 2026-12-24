import { membership } from "@/content";
import type { Tier } from "@/content/types";

/*
 * What the plan page needs to know about the three memberships. Pages import
 * this on the server and pass it on, so the browser never downloads the rest
 * of the membership content.
 */

export type Arrangement = Pick<Tier, "id" | "name" | "audience" | "priceUsd" | "priceIsFrom">;

export const arrangements: Arrangement[] = membership.tiers.map(
  ({ id, name, audience, priceUsd, priceIsFrom }) => ({ id, name, audience, priceUsd, priceIsFrom }),
);

/** Stands beside the prices wherever they are shown. */
export const terms = membership.disclosure;
