import type { Consultation } from "@/lib/account/model";
import type { ThreadRow } from "@/server/core/admin";

/** Someone who waits to hear from the team: since when, for what, and where to answer. */
export type Wait = {
  person: string;
  name: string;
  since: string;
  /** What they did: "Wrote". */
  did: string;
  /** What they said last. Someone who only asked for a consultation may have said nothing. */
  words: string;
  href: string;
};

/**
 * Everyone who waits for an answer, each of them once, the longest wait first.
 * Someone who asked for a consultation and also wrote is best answered from
 * their own file, where both stand.
 */
export function whoWaits(requests: Consultation[], threads: ThreadRow[]): Wait[] {
  const waits = new Map<string, Wait>();
  // The longest wait comes first, so a second request by the same person changes nothing.
  for (const { id, memberId, email, name, message, createdAt } of requests) {
    const person = memberId ?? email.toLowerCase();
    if (waits.has(person)) continue;
    waits.set(person, {
      person,
      name,
      since: createdAt,
      did: "Asked for a consultation",
      words: message,
      href: `/admin/consultations?open=${id}`,
    });
  }
  for (const { memberId, name, asks, waitingSince, sentAt } of threads) {
    const asked = waits.get(memberId)?.since;
    const wrote = waitingSince ?? sentAt;
    waits.set(memberId, {
      person: memberId,
      name,
      since: asked && asked < wrote ? asked : wrote,
      did: asked ? "Asked for a consultation, and wrote" : "Wrote",
      words: asks ?? "",
      href: asked ? `/admin/members/${memberId}` : `/admin/messages?open=${memberId}`,
    });
  }
  return [...waits.values()].sort((a, b) => a.since.localeCompare(b.since));
}
