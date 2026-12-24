"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Result } from "@/lib/account/model";
import { isOutdated, isSomeoneElse } from "@/lib/account/opened";
import { useIsTour } from "../actions";
import { useOnHide } from "../controls";

/** How long after the last change it saves, and how often it tries again when it could not. */
const PAUSE = 800;
const AGAIN = 8000;

export type Saving =
  /** "held": something has to be decided first, see `save` below. "outdated": see isOutdated(). */
  | { state: "resting" | "held" | "unreachable" | "outdated" | "tour" }
  /** `someoneElse`: another account is signed in to this browser now. */
  | { state: "signed-out"; someoneElse: boolean }
  /** `at` is when it was last saved, if it was. */
  | { state: "saving"; at?: string }
  | { state: "saved"; at: string }
  | { state: "refused"; error: string };

export const SIGNED_OUT: Result<never> = { ok: false, error: "", code: "signed-out" };

function clock(): string {
  return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Closing the window would lose what is not saved, so the browser asks first. */
export function useAskBeforeClosing(unsaved: boolean): void {
  useEffect(() => {
    if (!unsaved) return;
    const hold = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", hold);
    return () => window.removeEventListener("beforeunload", hold);
  }, [unsaved]);
}

/**
 * Saves something while it is being written: a moment after each change, and
 * at once when the person leaves a field, the page or the tab. What could not
 * be saved stays in the window, and is sent again until it is.
 *
 * Saving refreshes nothing while they write. But a page seen before, which the
 * browser's Back shows again as it was, would not know of it. So once they
 * leave, whatever they come to is read anew.
 *
 * `save` answers null when it must not go on until the person has chosen
 * something. Call `flush` once they have. If it waits for anything before it
 * sends, it has to ask `wanted` first: they may have let go of the value by then.
 */
export function useAutosave<T>(
  save: (value: T, wanted: () => boolean) => Promise<Result<unknown> | null>,
) {
  const tour = useIsTour();
  const router = useRouter();
  const [saving, setSaving] = useState<Saving>({ state: "resting" });
  const work = useRef<{
    /** What the server has not heard yet. */
    unsent: { value: T } | null;
    /** What is on its way there. */
    sending: { value: T } | null;
    run: Promise<boolean> | null;
    timer?: ReturnType<typeof setTimeout>;
    /** Whether anything was saved since they came to this page. */
    news: boolean;
  }>({ unsent: null, sending: null, run: null, news: false });

  async function send(): Promise<boolean> {
    const own = work.current;
    while (own.unsent) {
      const next = own.unsent;
      const wanted = () => own.sending === next;
      own.unsent = null;
      own.sending = next;
      let answer: Result<unknown> | null | undefined;
      let outdated = false;
      try {
        answer = isSomeoneElse() ? SIGNED_OUT : await save(next.value, wanted);
      } catch (failure) {
        // No answer at all: the connection is gone, or the server is, or this page is too old for it.
        outdated = isOutdated(failure);
      }
      if (!wanted()) continue;
      own.sending = null;
      if (answer?.ok) {
        own.news = true;
        if (!own.unsent) setSaving({ state: "saved", at: clock() });
        continue;
      }
      own.unsent ??= next;
      if (answer === undefined) setSaving({ state: outdated ? "outdated" : "unreachable" });
      else if (answer === null) setSaving({ state: "held" });
      else if (answer.code === "signed-out") setSaving({ state: "signed-out", someoneElse: isSomeoneElse() });
      else setSaving({ state: "refused", error: answer.error });
      return false;
    }
    return true;
  }

  /** Saves what is not saved yet. Resolves with whether everything is. */
  function flush(): Promise<boolean> {
    const own = work.current;
    clearTimeout(own.timer);
    own.run ??= send().finally(() => {
      own.run = null;
    });
    return own.run;
  }

  function change(value: T) {
    if (tour) {
      setSaving({ state: "tour" });
      return;
    }
    // Whatever stands in the way is still said while they write on.
    setSaving((was) => {
      if (was.state === "resting") return { state: "saving" };
      return was.state === "saved" ? { state: "saving", at: was.at } : was;
    });
    const own = work.current;
    own.unsent = { value };
    clearTimeout(own.timer);
    own.timer = setTimeout(flush, PAUSE);
  }

  /** Lets go of what is not saved, and of what is on its way. */
  function drop() {
    const own = work.current;
    clearTimeout(own.timer);
    own.unsent = null;
    own.sending = null;
    setSaving({ state: "resting" });
  }

  const latest = useEffectEvent(() => void flush());
  useOnHide(async () => {
    await flush();
    if (!work.current.news) return;
    work.current.news = false;
    router.refresh();
  });

  useEffect(() => {
    const onLeave = () => {
      if (document.visibilityState === "hidden") latest();
    };
    document.addEventListener("visibilitychange", onLeave);
    return () => document.removeEventListener("visibilitychange", onLeave);
  }, []);

  const { state } = saving;
  const kept = state === "resting" || state === "saved" || state === "tour";
  useAskBeforeClosing(!kept);

  // Back online, or back from signing in again in another tab.
  useEffect(() => {
    if (state !== "unreachable" && state !== "signed-out") return;
    const again = () => latest();
    const timer = state === "unreachable" ? setInterval(again, AGAIN) : undefined;
    window.addEventListener("online", again);
    window.addEventListener("focus", again);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", again);
      window.removeEventListener("focus", again);
    };
  }, [state]);

  const unsaved = () => work.current.unsent !== null || work.current.sending !== null;

  return { saving, kept, change, flush, drop, unsaved };
}
