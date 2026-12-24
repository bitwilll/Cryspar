import type { Heir, LegacyDraft } from "./model";

/** The heirs who have a name. A line without one is not saved, and not read back. */
export function named(heirs: Heir[]): Heir[] {
  return heirs.filter((heir) => heir.name.trim() !== "");
}

/** Whether a draft says nothing yet. */
export function isEmpty({ reserveShare, heirs, fallback, holdsBitcoin, notes }: LegacyDraft): boolean {
  return reserveShare === 0 && named(heirs).length === 0 && !fallback.trim() && !holdsBitcoin && !notes.trim();
}
