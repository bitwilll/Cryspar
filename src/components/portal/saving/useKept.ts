"use client";

import { useRef, useState } from "react";
import type { Kept, Result } from "@/lib/account/model";
import { useAutosave } from "./useAutosave";

/** How many versions are remembered that were sent and got no answer. */
const UNANSWERED = 3;

/** Something as it is saved, and since when. */
type Version<T> = { value: T; at: string };

/**
 * Something of the plan that is saved while it is written, and never over
 * words this window has not shown. When another window has changed it in the
 * meantime, nothing more is saved until the person has chosen which of the
 * two to keep.
 *
 * `sendable` gives as much of it as the server would take now. What cannot be
 * sent yet stays there as it is saved.
 */
export function useKept<T>(
  saved: T,
  updatedAt: string | null,
  save: (next: T, known: T[]) => Promise<Result<Kept<T>>>,
  sendable: (next: T, there: T) => T = (next) => next,
) {
  const [value, setValue] = useState(saved);
  /** The latest version that this window knows of. */
  const [latest, setLatest] = useState<Version<T>>({ value: saved, at: updatedAt ?? "" });
  /** The date the page last came with. */
  const [cameWith, setCameWith] = useState(updatedAt);
  /** What another window left, until they have chosen. */
  const [other, setOther] = useState<{ value: T } | null>(null);
  /** The server's last answer, and what it was sent since: one save can follow another before this is drawn again. */
  const own = useRef<{ answer: Version<T>; sent: T[]; asking: boolean }>({
    answer: latest,
    sent: [],
    asking: false,
  });

  const autosave = useAutosave<T>(async (typed) => {
    if (own.current.asking) return null;
    const { answer } = own.current;
    const there = answer.at > latest.at ? answer.value : latest.value;
    const next = sendable(typed, there);
    own.current.sent = [...own.current.sent, next].slice(-UNANSWERED);
    const result = await save(next, [there, ...own.current.sent]);
    if (!result.ok) return result;
    const { saved: done, kept, at } = result.data;
    own.current = { answer: { value: kept, at }, sent: [], asking: !done };
    setLatest({ value: kept, at });
    if (done) return result;
    setOther({ value: kept });
    return null;
  });

  // The page comes again when something else on it was saved, and when they come back to it. What
  // another window saved in the meantime is shown then, but never in the place of words that are
  // still on their way: if both have changed the same thing, the server says so and they choose.
  if (updatedAt !== cameWith) {
    setCameWith(updatedAt);
    if (autosave.kept && updatedAt && updatedAt > latest.at) {
      setValue(saved);
      setLatest({ value: saved, at: updatedAt });
    }
  }

  function change(next: T) {
    setValue(next);
    autosave.change(next);
  }

  /** They have chosen: this window's version, or the other one. */
  function choose(which: "this" | "other") {
    own.current.asking = false;
    setOther(null);
    if (which === "this") {
      void autosave.flush();
    } else if (other) {
      setValue(other.value);
      autosave.drop();
    }
  }

  return {
    value,
    /** What is saved, as far as this window knows. */
    there: latest.value,
    change,
    saving: autosave.saving,
    flush: () => void autosave.flush(),
    choice: other && { other: other.value, choose },
  };
}
