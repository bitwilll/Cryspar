import { pageAccount } from "./opened";

/*
 * Words that are not saved or sent yet also stay in this tab, so that neither
 * a reload nor signing in again costs anyone a sentence. Whoever signs in next
 * in the same tab does not find them, and signing out clears them (load.ts).
 */

const placeOf = (name: string) => `${name}:${pageAccount()}`;

export function readKept(name: string): string {
  try {
    return sessionStorage.getItem(placeOf(name)) ?? "";
  } catch {
    return "";
  }
}

/** Keeps a text under this name. An empty one takes it away. */
export function keep(name: string, text: string): void {
  try {
    if (text) sessionStorage.setItem(placeOf(name), text);
    else sessionStorage.removeItem(placeOf(name));
  } catch {
    // This browser keeps nothing for the site. The words are still on the page.
  }
}
