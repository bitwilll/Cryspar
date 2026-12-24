import {
  CONSULTATION_STATES,
  DOCUMENT_STATES,
  type DocumentState,
  MILESTONE_STATES,
  MILESTONES,
  type Role,
  STAGES,
} from "@/lib/account/model";
import { asSentence } from "@/lib/format";
import type { Activity } from "@/server/core/admin";

/** How the admin portal puts counts, choices and log entries into words. */

const NUMBERS = [
  "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
];

/** Small numbers as words and larger ones as digits, for running text: "two", "41". */
function inWords(count: number): string {
  return NUMBERS[count] ?? count.toLocaleString("en-US");
}

/** A count and its noun: "one person", "41 people". Beside a large number, `beside` keeps the small ones in digits too. */
export function countOf(count: number, one: string, many: string, beside = 0): string {
  const number = NUMBERS[beside] ? inWords(count) : count.toLocaleString("en-US");
  return `${number} ${count === 1 ? one : many}`;
}

/** The same words, ready to begin a sentence. */
export function opening(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The beginning of a sentence about so many people: "Nobody is", "One person is", "Three people are". */
export function peopleAre(count: number): string {
  return count === 0 ? "Nobody is" : opening(countOf(count, "person is", "people are"));
}

/** The end of a sentence that lists things: "a, b or c". */
export function inARow(parts: string[], word: "and" | "or"): string {
  return parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} ${word} ${parts.at(-1)}`;
}

function labelOf(choices: ReadonlyArray<{ id: string; label: string }>, id: string): string {
  return choices.find((choice) => choice.id === id)?.label ?? id;
}

export const stageLabel = (stage: string) => labelOf(STAGES, stage);

export const ROLES: Record<Role, { label: string; may: string }> = {
  owner: {
    label: "Owner",
    may: "Does everything an admin does, and decides who is on the team.",
  },
  admin: {
    label: "Admin",
    may: "Sees members’ files, answers them, keeps their steps and documents up to date, and reviews what they write for the website.",
  },
  member: { label: "Off the team", may: "Keeps their own account, and sees nothing here." },
};

const MEMBERSHIPS: Record<string, string> = {
  horizon: "Horizon",
  meridian: "Meridian",
  continuum: "Continuum",
  undecided: "Undecided",
};

/** The membership someone is asking about, or an empty string when they have not said. */
export function membershipLabel(interest: string | null): string {
  return MEMBERSHIPS[interest ?? ""] ?? "";
}

/** Where a paper stands, as the team says it. The member reads the words in the model. */
export function documentStands(state: DocumentState, callName: string): string {
  return state === "review" ? `With ${callName} to review` : labelOf(DOCUMENT_STATES, state);
}

/** Who holds the original of a paper. What is written for the member as "Your lawyer" is theirs, seen from here. */
export function keeper(heldBy: string, callName: string): string {
  if (!heldBy) return "Nobody named as holding the original";
  if (/^(you|the member)$/i.test(heldBy)) return `Original held by ${callName}`;
  return `Original held by ${heldBy.replace(/^your\b/i, "their")}`;
}

/** A document in the log, by its new state: the words before the member's name, and those after it. */
const DOCUMENT_ENTRIES: Record<DocumentState, (name: string) => [string, string]> = {
  draft: (name) => [`listed “${name}” as a draft for`, "."],
  review: (name) => [`listed “${name}” for`, " to review."],
  signed: (name) => [`listed “${name}” as signed for`, "."],
  filed: (name) => [`listed “${name}” as a copy on file for`, "."],
};

/**
 * The link that dials a number as someone typed it, or null when there is no
 * number in it. An extension is not dialed with it, and neither is the "(0)"
 * that only counts inside the country: "+44 (0)20 7946 0958 ext. 3".
 */
export function dial(phone: string): string | null {
  const [number = ""] = phone.match(/\+?\s*[\d(](?:[\d\s().–-]|\/(?=\d))*/) ?? [];
  const digits = number.replace(/^((?:\+|00)\s*\d+\s*)\(0\)/, "$1").replace(/[^\d+]/g, "");
  return /\d/.test(digits) ? `tel:${digits}` : null;
}

/**
 * One entry of the log as a sentence that begins with who did it. It comes in
 * two halves, because the member it is about stands between them.
 *
 * When a member closes their account, the log forgets whom its entries were
 * about and what they said, so every sentence also has to work without that.
 */
export function tell({ action, detail, memberReference }: Activity): [before: string, after: string] {
  switch (action) {
    // Many requests come from visitors, who are not members.
    case "consultation.updated": {
      if (!detail) return ["marked a consultation request.", ""];
      const state = labelOf(CONSULTATION_STATES, detail.replace(/^Marked /, "")).toLowerCase();
      return memberReference
        ? ["marked the consultation request of", ` as ${state}.`]
        : [`marked a consultation request as ${state}.`, ""];
    }
    case "consultation.noted":
      return memberReference
        ? ["changed the note on the consultation request of", "."]
        : ["changed the note on a consultation request.", ""];
    case "consultation.removed":
      return memberReference
        ? ["deleted a consultation request of", "."]
        : ["deleted a consultation request.", ""];
    case "member.stage":
      if (!detail) return ["changed the stage of", "."];
      return ["moved", ` to “${stageLabel(detail.replace(/^Moved to /, ""))}”.`];
    case "member.step": {
      if (!detail) return ["marked a step for", "."];
      const [id, state] = splitLast(detail, ": ");
      const step = labelOf(MILESTONES, id);
      if (state === "noted") return [`changed the note on “${step}” for`, "."];
      return [`marked “${step}” as ${labelOf(MILESTONE_STATES, state).toLowerCase()} for`, "."];
    }
    case "member.document": {
      if (!detail) return ["changed the list of documents of", "."];
      const [name, state] = splitLast(detail, ": ");
      if (state === "removed") return [`took “${name}” off the list of documents of`, "."];
      const known = DOCUMENT_STATES.find(({ id }) => id === state);
      return known ? DOCUMENT_ENTRIES[known.id](name) : [`changed “${name}” for`, "."];
    }
    case "member.message":
      return ["wrote to", "."];
    case "member.no-answer":
      return ["marked the messages of", " as needing no answer."];
    case "member.closed":
      return ["closed a member’s account.", ""];
    case "team.invited":
      return [`invited someone to the team as ${aRole(detail)}.`, ""];
    case "team.invite-revoked":
      return [`took back an invitation to join as ${aRole(detail)}.`, ""];
    case "team.joined":
      return [`joined the team as ${aRole(detail)}.`, ""];
    case "team.renamed":
      return [asSentence(`changed their name to ${detail}`), ""];
    case "team.owner":
      return ["became the first owner.", ""];
    case "team.role":
      if (!detail) return ["changed the role of", "."];
      return detail === "member" ? ["took", " off the team."] : ["made", ` ${aRole(detail)}.`];
    case "voice.published":
      return ["published the words of", "."];
    case "voice.declined":
      return ["declined the words of", "."];
    case "voice.taken-down":
      return ["took the words of", " off the website."];
    default:
      return [`${action}${detail ? `, ${detail}` : ""}`, ""];
  }
}

function aRole(role: string): string {
  return role === "owner" ? "an owner" : "an admin";
}

/** Splits at the last mark, because a document's name may hold the mark too. */
function splitLast(text: string, mark: string): [string, string] {
  const at = text.lastIndexOf(mark);
  return at < 0 ? [text, ""] : [text.slice(0, at), text.slice(at + mark.length)];
}
