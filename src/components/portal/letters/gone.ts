/** The title of a letter deleted a moment ago, for the list to say so once. Known in this window only. */
let title: string | null = null;

export function sayGone(name: string): void {
  title = name;
}

/** Forgotten a moment after it is read, and not at once: development runs every effect twice. */
export function takeGone(): string | null {
  window.setTimeout(() => {
    title = null;
  });
  return title;
}
