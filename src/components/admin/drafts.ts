"use client";

import type { Problem } from "@/components/portal/actions";
import { useBegun } from "@/components/portal/saving/useBegun";

/** What the team changes in one go: a few fields, and a note among them. */
type Fields = Record<string, string> & { note: string };

/** Only the fields somebody touched, so what a colleague changes meanwhile shows through. */
type Draft<T extends Fields> = {
  fields: Partial<T>;
  /** The note as it stood when they began to write in it. */
  noteFrom?: string;
};

/**
 * Changes that somebody has begun and not saved, by the id of what they are
 * about. They stay in this tab until they are saved or given up.
 */
export function useDrafts<T extends Fields>(name: string) {
  const { begun: drafts, put, forget } = useBegun<Draft<T>>(name);

  /** Everything as the form shows it: how it stands, with what they changed. */
  function read(id: string, saved: T): T {
    return { ...saved, ...drafts[id]?.fields };
  }

  function change(id: string, saved: T, fields: Partial<T>) {
    put(id, (before) => ({
      fields: { ...before?.fields, ...fields },
      noteFrom: before?.noteFrom ?? (fields.note === undefined ? undefined : saved.note),
    }));
  }

  /** What is different from how it stands, and nothing else. */
  function changes(id: string, saved: T): Partial<T> {
    const touched = Object.entries(drafts[id]?.fields ?? {});
    return Object.fromEntries(touched.filter(([key, value]) => value?.trim() !== saved[key])) as Partial<T>;
  }

  function isChanged(id: string, saved: T): boolean {
    return Object.keys(changes(id, saved)).length > 0;
  }

  /**
   * What to send. Only what changed, so nobody saves over a colleague's words
   * unseen. `refused` is why the last attempt failed: whoever was told that the
   * note says something else by now sends theirs without the one they started
   * from, and it takes the other's place.
   */
  function toSend(id: string, saved: T, refused: Problem | null): Partial<T> & { noteFrom?: string } {
    return { ...changes(id, saved), noteFrom: refused?.field === "note" ? undefined : drafts[id]?.noteFrom };
  }

  return { read, change, forget, isChanged, toSend };
}
