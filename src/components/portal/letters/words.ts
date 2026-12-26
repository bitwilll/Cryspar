import { type Letter, type LetterSummary, type LetterTo, LIMITS } from "@/lib/account/model";
import { cut, line } from "@/lib/input";

/** What the server saves of a letter. */
export type LetterText = Pick<Letter, "to" | "toName" | "title" | "body">;

/** A letter in the list. Only an open one shows its first words. */
export type ListedLetter = LetterSummary & { opening: string };

type Envelope = Pick<LetterText, "to" | "toName">;

/** Enough of a letter to know it by. */
export const OPENING = 420;

/** Where letters are kept, and how they reach anyone. Said in these words wherever it is said. */
export const KEPT =
  "Your letters are kept in your account. Cryspar’s team has no screen that opens them, and nobody here passes them on. Print each one, and leave a signed copy with your lawyer.";

export function textOf({ to, toName, title, body }: LetterText): LetterText {
  return { to, toName, title, body };
}

/** Who it is for, as on an envelope: "Riley", "whoever is there". */
function addressee({ to, toName }: Envelope): string {
  if (to === "myself") return "myself";
  if (to === "whoever") return "whoever is there";
  return toName.trim() || "someone I love";
}

export function addressOf(letter: Envelope): string {
  return `To ${addressee(letter)}`;
}

/** What a writer calls someone: "Riley" for "Riley Morgan", and "Aunt Rosa" whole. */
export function calledBy(name: string): string {
  const whole = name.trim();
  return /^(aunt(ie)?|uncle|grand\w*|granny|dr|mrs?|ms)\b/i.test(whole) ? whole : whole.split(/\s+/)[0];
}

/** What it is called until it has a title of its own. Onboarding calls a first letter the same. */
export function titleOf(letter: Envelope & { title: string }): string {
  return letter.title.trim() || `For ${addressee(letter)}`;
}

/**
 * What the server keeps of a text, to compare what is there with what was sent. The first time it is saved
 * the empty lines around it are left off, so here they never count.
 */
export function asKept({ to, toName, title, body }: LetterText): string {
  return JSON.stringify([
    to,
    line(toName, LIMITS.name),
    line(title, LIMITS.letterTitle),
    cut(body.trim(), LIMITS.letterBody),
  ]);
}

/** Said when more is written than is kept. The server keeps the beginning, and says nothing about the rest. */
export function tooLong(length: number): string {
  const most = LIMITS.letterBody.toLocaleString("en-US");
  const over = (length - LIMITS.letterBody).toLocaleString("en-US");
  return `A letter here holds ${most} characters, and this one is ${over} over. What is over is not saved.`;
}

/** Whether the title already says who it is for. */
export function saysWho(letter: Envelope & { title: string }): boolean {
  return titleOf(letter).toLowerCase() === `for ${addressee(letter)}`.toLowerCase();
}

/** How a letter begins, until its writer puts it another way. */
export function greetingFor({ to, toName }: Envelope, callName: string): string {
  const names: Record<LetterTo, string> = {
    family: toName.trim() && `Dear ${toName.trim()}`,
    myself: `Dear ${callName}`,
    whoever: "To whoever is there",
  };
  return names[to] && `${names[to]},\n\n`;
}

/** The paragraphs with the empty lines after them, so that they stand exactly where they were typed. */
export function paragraphsOf(body: string): string[] {
  return body.split(/(?<=\n\n)(?=[^\n])/);
}

/** The letter as plain text, to copy or to keep. */
export function asText(letter: LetterText): string {
  return `${titleOf(letter)}\n\n${letter.body.trim()}\n`;
}

/** The title as the name of a file, without what some systems refuse in one. */
export function fileNameOf(letter: LetterText): string {
  const name = titleOf(letter).replace(/[\\/:*?"<>|\p{Cc}]+/gu, " ").replace(/\s+/g, " ");
  return `${name.trim().replace(/^\.+|\.+$/g, "").slice(0, 80) || "Letter"}.txt`;
}

/** Names one state of a letter, for a window that asks whether it still shows the latest. */
export function tagOf(updatedAt: string, sealed: boolean): string {
  return `"${updatedAt}${sealed ? " sealed" : ""}"`;
}
