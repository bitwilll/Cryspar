import type { Overview } from "@/server/core/member";

/** The stations of a consultation, as a member would say them. */
export const STATIONS = [
  { id: "new", label: "Requested" },
  { id: "contacted", label: "In touch" },
  { id: "scheduled", label: "Arranged" },
  { id: "held", label: "Held" },
] as const;

export type Standing = {
  at: (typeof STATIONS)[number]["id"];
  /** When it was asked for. Null when the team held one that nobody requested here. */
  askedAt: string | null;
  /** The address given with the request, which is the one the team writes to. */
  email: string | null;
};

/**
 * Where someone's consultation stands. Two records tell it: their latest open
 * request, and the step the team marks. The one that says more wins, except
 * that a request made after a consultation was held is about the next one.
 */
export function standingOf({
  consultation,
  together,
}: Pick<Overview, "consultation" | "together">): Standing | null {
  const step = together.find(({ id }) => id === "consultation");
  const heldSince = step?.state === "done" ? (step.updatedAt ?? "") : null;
  const station = STATIONS.find(({ id }) => id === consultation?.state);
  if (heldSince !== null && (!consultation || heldSince > consultation.createdAt)) {
    return { at: "held", askedAt: consultation?.createdAt ?? null, email: consultation?.email ?? null };
  }
  if (consultation && station) {
    return { at: station.id, askedAt: consultation.createdAt, email: consultation.email };
  }
  return step?.state === "underway" ? { at: "contacted", askedAt: null, email: null } : null;
}
