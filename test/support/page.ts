/**
 * A page without a browser, for the records in welcome/saving.ts: as much of
 * React as they need, and a way to the server that a test decides about.
 */
import type { Result } from "@/lib/account/model";

/* ───────────── React ───────────── */

export type Page = { kept: unknown[]; next: number };
export const newPage = (): Page => ({ kept: [], next: 0 });

let page = newPage();

/** Calls a hook as React does each time it draws: every useState and useRef finds what it kept the last time. */
export function onPage<T>(on: Page, hook: () => T): T {
  page = on;
  page.next = 0;
  return hook();
}

function kept<T>(first: () => T): { all: unknown[]; at: number } {
  const at = page.next++;
  if (!(at in page.kept)) page.kept[at] = first();
  return { all: page.kept, at };
}

export function useState<T>(first: T | (() => T)): [T, (value: T | ((was: T) => T)) => void] {
  const { all, at } = kept(() => (first instanceof Function ? first() : first));
  const set = (value: T | ((was: T) => T)) => {
    all[at] = value instanceof Function ? value(all[at] as T) : value;
  };
  return [all[at] as T, set];
}

export function useRef<T>(first: T): { current: T } {
  const { all, at } = kept(() => ({ current: first }));
  return all[at] as { current: T };
}

/* ───────────── The way to the server ───────────── */

/** What is sent goes through here. It throws when no answer comes. */
export const way: { send: (action: string, args: unknown[]) => Promise<Result<unknown>> } = {
  send: async () => {
    throw new Error("Nobody has said yet where this goes.");
  },
};

export async function withConfirmation(run: () => Promise<Result<unknown>>): Promise<Result<unknown>> {
  try {
    return await run();
  } catch {
    return { ok: false, error: "We could not reach the server." };
  }
}

const sending = (action: string) => (...args: unknown[]) => way.send(action, args);
export const savePerson = sending("savePerson");
export const removePerson = sending("removePerson");
export const readBeginning = sending("readBeginning");
export const saveAnswers = sending("saveAnswers");
export const saveLetter = sending("saveLetter");
export const startLetter = sending("startLetter");
