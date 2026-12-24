"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type Letter, LIMITS } from "@/lib/account/model";
import { isSomeoneElse } from "@/lib/account/opened";
import { useIsTour, usePortalActions } from "../actions";
import { SIGNED_OUT, useAutosave } from "../saving/useAutosave";
import { asKept, type LetterText, tagOf, textOf, tooLong } from "./words";

/** What became of the letter in another window while there were unsaved words in this one. */
export type Elsewhere = { done: "changed" | "sealed"; letter: Letter } | { done: "removed" };

/*
 * Words that are not saved yet also stay in this tab, so that a reload, a
 * phone that let the page go or signing in again costs nobody a sentence.
 * They leave it as soon as the server has them.
 */
type Copy = { version: string; text: LetterText };

const placeOf = (id: string) => `letter:${id}`;

function readCopy(id: string): Copy | null {
  try {
    return JSON.parse(sessionStorage.getItem(placeOf(id)) ?? "null");
  } catch {
    return null;
  }
}

function keepCopy(id: string, copy: Copy | null) {
  try {
    if (copy) sessionStorage.setItem(placeOf(id), JSON.stringify(copy));
    else sessionStorage.removeItem(placeOf(id));
  } catch {
    // This browser keeps nothing for the site. The words are still in the window.
  }
}

/**
 * One letter while it is open in this window: saved as it is written, and in
 * step with other windows that have the same letter open. It looks at the
 * server's copy whenever the person comes back to the window and before every
 * save, and never saves over words it has not shown.
 */
export function useLetter(saved: Letter) {
  const { id } = saved;
  const { saveLetter } = usePortalActions();
  const tour = useIsTour();
  const [text, setText] = useState(() => textOf(saved));
  const [sealedAt, setSealedAt] = useState(saved.sealedAt);
  const [elsewhere, setElsewhere] = useState<Elsewhere | null>(null);
  /** It was changed in another window, and what is shown is the latest. */
  const [caughtUp, setCaughtUp] = useState(false);
  /*
   * What the saving and the looking go by. Not state: both go on for a while,
   * and have to see what has changed since they began.
   */
  const known = useRef<{
    /** The version these words build on, and whether the letter was sealed then. */
    version: string;
    sealed: boolean;
    /** The words here, and the last ones sent. */
    here: LetterText | null;
    sent: string;
  }>({ version: saved.updatedAt, sealed: saved.sealedAt !== null, here: null, sent: "" });

  const { saving, kept, change: queue, flush, drop, unsaved } = useAutosave<LetterText>(async (next, wanted) => {
    const own = known.current;
    const found = await look();
    if (found !== "same") return found === "signed-out" ? SIGNED_OUT : null;
    // Pressing "Use the other one" leaves the letter, which begins a save. It must not outlive the choice.
    if (!wanted()) return null;
    own.sent = asKept(next);
    const result = await saveLetter(id, next, own.version);
    if (!result.ok) {
      // Changed, sealed or deleted in another window in the meantime.
      const held = result.code === "not-found" && (await look()) === "held";
      return held ? null : result;
    }
    own.version = result.data.savedAt;
    if (next.body.length > LIMITS.letterBody) return { ok: false, error: tooLong(next.body.length) };
    if (own.here === next) keepCopy(id, null);
    return result;
  });

  /** Looks at the server's copy. "held": there is something to choose before these words can be saved. */
  async function look(): Promise<"same" | "held" | "signed-out"> {
    if (isSomeoneElse()) return "signed-out";
    const { version, sealed } = known.current;
    const answer = await fetch(`/portal/letters/${id}/latest`, {
      cache: "no-store",
      headers: { "If-None-Match": tagOf(version, sealed) },
    });
    if (answer.status === 401 || answer.redirected) return "signed-out";
    if (answer.status === 304) return "same";
    if (answer.status === 404) {
      setElsewhere({ done: "removed" });
      return "held";
    }
    if (!answer.ok) throw new Error(`The letter could not be read (${answer.status})`);
    return compare(await answer.json());
  }

  function compare(latest: Letter): "same" | "held" {
    const own = known.current;
    const mine = latest.updatedAt === own.version || asKept(latest) === own.sent;
    if (mine) own.version = latest.updatedAt;
    if (mine && (latest.sealedAt !== null) === own.sealed) return "same";
    if (unsaved()) {
      setElsewhere({ done: latest.sealedAt ? "sealed" : "changed", letter: latest });
      return "held";
    }
    take(latest);
    setCaughtUp(!mine);
    return "same";
  }

  /** Shows the server's copy. Whoever is writing stays where they were in it. */
  function take(latest: Letter) {
    known.current.version = latest.updatedAt;
    known.current.sealed = latest.sealedAt !== null;
    const box = document.activeElement instanceof HTMLTextAreaElement ? document.activeElement : null;
    const caret = box?.selectionStart ?? 0;
    flushSync(() => {
      setText(textOf(latest));
      setSealedAt(latest.sealedAt);
      setElsewhere(null);
    });
    box?.setSelectionRange(caret, caret);
  }

  /** Marks it as sealed at this moment, or as open. */
  function setSealed(sealed: boolean) {
    known.current.sealed = sealed;
    setSealedAt(sealed ? new Date().toISOString() : null);
  }

  function change(changes: Partial<LetterText>) {
    const next = { ...text, ...changes };
    setText(next);
    setCaughtUp(false);
    if (!tour) {
      known.current.here = next;
      keepCopy(id, { version: known.current.version, text: next });
    }
    queue(next);
  }

  /** Goes on with the words in this window, over whatever another one saved. */
  function keepThese() {
    if (elsewhere && elsewhere.done !== "removed") known.current.version = elsewhere.letter.updatedAt;
    setElsewhere(null);
    return flush();
  }

  /** Lets go of the words in this window. */
  function keepThose() {
    if (!elsewhere || elsewhere.done === "removed") return;
    drop();
    keepCopy(id, null);
    take(elsewhere.letter);
  }

  function forget() {
    drop();
    keepCopy(id, null);
  }

  // On arriving, and on coming back to the page, the window or the tab.
  const arrive = useEffectEvent(() => {
    if (tour) return;
    const copy = known.current.here ? null : readCopy(id);
    if (copy && asKept(copy.text) !== asKept(text)) {
      known.current.version = copy.version;
      known.current.here = copy.text;
      setText(copy.text);
      setSealed(false);
      queue(copy.text);
      return;
    }
    // Without a connection there is nothing to hear, and the next save will say so.
    if (document.visibilityState === "visible" && !unsaved()) look().catch(() => {});
  });
  useEffect(() => {
    const again = () => arrive();
    again();
    window.addEventListener("focus", again);
    document.addEventListener("visibilitychange", again);
    return () => {
      window.removeEventListener("focus", again);
      document.removeEventListener("visibilitychange", again);
    };
  }, []);

  return {
    text,
    change,
    sealedAt,
    setSealed,
    saving,
    kept,
    elsewhere,
    caughtUp,
    flush,
    unsaved,
    keepThese,
    keepThose,
    forget,
  };
}
