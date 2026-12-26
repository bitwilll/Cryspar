"use client";

import { useRef, useState } from "react";
import { asKept, tooLong } from "@/components/portal/letters/words";
import {
  type Beginning,
  type Letter,
  type LetterTo,
  LIMITS,
  type Person,
  type PlanAnswers,
  type Result,
} from "@/lib/account/model";
import { withConfirmation } from "@/lib/account/passkey";
import { line } from "@/lib/input";
import {
  readBeginning,
  removePerson,
  saveAnswers,
  saveLetter,
  savePerson,
  startLetter,
} from "@/server/actions/member";

/*
 * Nothing is lost here. What someone chooses is saved the moment they choose
 * it, and what they write a moment after they pause; keep() saves the rest for
 * certain, and the next question waits for it. A save that failed keeps what
 * it was carrying and sends it again with the next one. As long as pending()
 * is true the server has not heard, or not answered, everything.
 *
 * The page can also stay open while someone goes on in the portal or in
 * another window. isBehind() compares what is saved now with what was saved
 * from here, or was there when the page came. The `saved` a hook is given is
 * no measure for that: Next.js renews it on the way back to a page it kept,
 * and nothing of what stands on that page.
 */

export type Saving = "idle" | "saving" | "saved" | "failed";

const DONE: Result<unknown> = { ok: true, data: null };
/** How long after the last letter typed it is saved, and the longest it waits while someone writes on, in ms. */
const PAUSE = 800;
const LONGEST = 5000;

/** Sends one save after another, never two at a time. */
function useSaves() {
  const [saving, setSaving] = useState<Saving>("idle");
  const queue = useRef(Promise.resolve(DONE));
  const sending = useRef(false);
  const timer = useRef(0);
  const waitingSince = useRef(0);

  /** Saves as soon as what went before has arrived. `save` gives null when there is nothing left to save. */
  function now(save: () => Promise<Result<unknown>> | null): Promise<Result<unknown>> {
    window.clearTimeout(timer.current);
    waitingSince.current = 0;
    queue.current = queue.current.then(async () => {
      const sent = save();
      if (!sent) return DONE;
      setSaving("saving");
      sending.current = true;
      const result = await sent;
      sending.current = false;
      setSaving(result.ok ? "saved" : "failed");
      return result;
    });
    return queue.current;
  }

  /** Saves in a moment, if nothing else is written until then. */
  function soon(save: () => void) {
    setSaving("idle");
    window.clearTimeout(timer.current);
    waitingSince.current ||= Date.now();
    const longest = waitingSince.current + LONGEST - Date.now();
    timer.current = window.setTimeout(save, Math.max(0, Math.min(PAUSE, longest)));
  }

  return { saving, sending, now, soon };
}

/** The answers that are typed. Every other one is chosen. */
const TYPED: ReadonlyArray<keyof PlanAnswers> = ["callName", "country", "ownWords"];
export const isTyped = (changes: Partial<PlanAnswers>) => TYPED.some((key) => key in changes);

/** `guess` is what they are called until they have said. */
export function useAnswers(saved: PlanAnswers, guess: string) {
  const [answers, setAnswers] = useState({ ...saved, callName: saved.callName || guess });
  const unsaved = useRef<Partial<PlanAnswers>>({});
  /** The answers as they were saved from here, or were when the page came. */
  const known = useRef(saved);
  const { saving, sending, now, soon } = useSaves();
  const unsent = () => Object.keys(unsaved.current).length > 0;

  async function send(behind?: number) {
    const changes = unsaved.current;
    unsaved.current = {};
    const result = await withConfirmation(() => saveAnswers(changes, behind));
    if (result.ok) {
      const sent = Object.keys(changes) as (keyof PlanAnswers)[];
      known.current = { ...known.current, ...Object.fromEntries(sent.map((key) => [key, result.data[key]])) };
    } else unsaved.current = { ...changes, ...unsaved.current };
    return result;
  }

  /** Saves whatever is not saved yet and, with `behind`, how many steps have been taken. */
  const keep = (behind?: number) =>
    now(() => (behind === undefined && !unsent() ? null : send(behind)));

  function change(changes: Partial<PlanAnswers>) {
    setAnswers((before) => ({ ...before, ...changes }));
    unsaved.current = { ...unsaved.current, ...changes };
    if (isTyped(changes)) soon(keep);
    else void keep();
  }

  const isBehind = (latest: PlanAnswers) =>
    (Object.keys(latest) as (keyof PlanAnswers)[]).some(
      (key) => String(latest[key]) !== String(known.current[key]),
    );

  return { answers, change, keep, isBehind, pending: () => sending.current || unsent(), saving };
}

/** What stands here about them. Nobody is asked for the last two: they come from the portal, if they were said there. */
const ABOUT_THEM = ["name", "role", "phone", "email", "relationship", "knows"] as const;
export type PersonDraft = Pick<Person, (typeof ABOUT_THEM)[number]>;
const NOBODY: PersonDraft = {
  name: "",
  role: "family",
  phone: "",
  email: "",
  relationship: "",
  knows: false,
};
/** The way the server keeps it. */
const asSaved = ({ name, role, phone, email, relationship, knows }: PersonDraft): PersonDraft => ({
  name: line(name, LIMITS.name),
  role,
  phone: line(phone, LIMITS.phone),
  email: line(email, LIMITS.email),
  relationship: line(relationship, LIMITS.relationship),
  knows,
});

/**
 * Whoever is to be called first. Saved only when asked to: half a name is
 * nobody. The page gives them their id. It would hear one from the server late
 * on a slow connection, or never, and then save the same person twice.
 */
export function usePerson(saved: Person | null) {
  const [person, setPerson] = useState(() => asSaved(saved ?? NOBODY));
  /** The name that is saved, which is the one the plan gives. */
  const [named, setNamed] = useState(person.name);
  /** Whom these fields are about, once anything about them was sent. */
  const id = useRef(saved?.id ?? null);
  const latest = useRef(person);
  /** Whoever was saved from here, or was there when the page came, and what stood here about them. */
  const known = useRef({ id: saved?.id ?? null, about: person });
  /** What was sent and never answered. It may have got there all the same. */
  const unanswered = useRef(new Set<keyof PersonDraft>());
  const { sending, now } = useSaves();

  function describe(changes: Partial<PersonDraft>) {
    latest.current = { ...latest.current, ...changes };
    setPerson(latest.current);
  }

  /** What was changed here and is not saved for certain. The rest may be newer in the portal by now. */
  function changes(): Partial<PersonDraft> {
    const changed: Partial<PersonDraft> = asSaved(latest.current);
    for (const key of ABOUT_THEM) {
      if (changed[key] === known.current.about[key] && !unanswered.current.has(key)) delete changed[key];
    }
    return changed;
  }
  const unsent = () => Object.keys(changes()).length > 0;

  async function send(): Promise<Result<unknown>> {
    const about = asSaved(latest.current);
    const changed = changes();
    const theirs = (id.current ??= crypto.randomUUID());
    // Taken off the list in another window meanwhile, whoever stands here is added again.
    const result = await withConfirmation(() =>
      savePerson({ ...changed, first: true }, theirs, { ...about, first: true }),
    );
    if (result.ok) {
      known.current = { id: theirs, about };
      unanswered.current.clear();
      setNamed(about.name);
    } else if (!result.field) {
      // What was refused for one of its fields did not get there. Anything else may have.
      for (const key of ABOUT_THEM) if (key in changed) unanswered.current.add(key);
    }
    return result;
  }

  /** Once more when they wrote on while the answer was on its way, or that would be left behind. */
  async function sendAll(): Promise<Result<unknown>> {
    const result = await send();
    return result.ok && unsent() ? sendAll() : result;
  }

  const keep = () => now(() => (unsent() ? sendAll() : null));

  async function takeOff(): Promise<Result<unknown>> {
    const theirs = id.current;
    const result = theirs ? await withConfirmation(() => removePerson(theirs)) : DONE;
    if (!result.ok && result.code !== "not-found") return result;
    id.current = null;
    latest.current = NOBODY;
    known.current = { id: null, about: NOBODY };
    unanswered.current.clear();
    setPerson(NOBODY);
    setNamed("");
    return DONE;
  }

  /** Takes them off the plan again, if anything about them was ever sent. */
  const drop = () => now(() => (id.current ? takeOff() : null));

  /** Whether anything about them is not saved yet. A number without a name is nobody's. */
  const pending = () => sending.current || (latest.current.name.trim() !== "" && unsent());
  const isBehind = (there: Person | null) =>
    (there?.id ?? null) !== known.current.id ||
    (there !== null && ABOUT_THEM.some((key) => asSaved(there)[key] !== known.current.about[key]));
  return { person, named, describe, keep, drop, isBehind, pending };
}

export type LetterDraft = { to: LetterTo | null; toName: string; body: string };

/** What a letter is called until its writer gives it a title of its own. */
function titleFor(to: LetterTo, toName: string): string {
  if (to === "myself") return "For myself";
  if (to === "whoever") return "For whoever is there";
  return toName.trim() ? `For ${toName.trim()}` : "For someone I love";
}

/** A letter as it is on the server now, or without an id the one they wrote in last. */
async function readThere(id: string | null): Promise<Letter | null> {
  if (!id) {
    const latest = await readBeginning();
    return latest.ok && latest.data.letter ? readThere(latest.data.letter.id) : null;
  }
  const answer = await fetch(`/portal/letters/${id}/latest`, { cache: "no-store" });
  return answer.ok && !answer.redirected ? answer.json() : null;
}

export function useLetter(saved: Letter | null) {
  const [letter, setLetter] = useState<LetterDraft>({
    to: saved?.to ?? null,
    toName: saved?.toName ?? "",
    body: saved?.body ?? "",
  });
  /** What the plan calls it, once there is something in it that is saved. */
  const [kept, setKept] = useState(saved?.body.trim() ? saved.title : "");
  const id = useRef(saved?.id ?? null);
  /** The version these words build on. The server never saves them over a newer one. */
  const version = useRef(saved?.updatedAt ?? "");
  /** What was sent since the server last answered. Some of it may have arrived all the same. */
  const unanswered = useRef<string[]>([]);
  const latest = useRef(letter);
  const changed = useRef(false);
  const { saving, sending, now, soon } = useSaves();
  const ownTitle = saved && saved.title !== titleFor(saved.to, saved.toName) ? saved.title : "";

  /** Whom it is for, when there is something to save: a letter starts with its first words. */
  function unsent(): LetterTo | null {
    const { to, body } = latest.current;
    return changed.current && (id.current || body.trim()) ? to : null;
  }

  /** A letter that says what was sent from here is no newer one from another window. */
  async function recognize() {
    if (unanswered.current.length === 0) return;
    const there = await readThere(id.current);
    if (!there || !unanswered.current.includes(asKept(there))) return;
    id.current = there.id;
    version.current = there.updatedAt;
  }

  async function send(to: LetterTo): Promise<Result<unknown>> {
    const { toName, body } = latest.current;
    changed.current = false;
    const title = ownTitle || titleFor(to, toName);
    const page = { to, toName: to === "family" ? toName : "", title, body };
    const result = await withConfirmation(async (): Promise<Result<{ savedAt: string }>> => {
      await recognize();
      unanswered.current.push(asKept(page));
      const again = id.current ? await saveLetter(id.current, page, version.current) : null;
      // Changed, closed or removed in another window meanwhile: these words become a letter of their own.
      if (again && (again.ok || again.code !== "not-found")) return again;
      const started = await startLetter(page);
      if (started.ok) id.current = started.data.id;
      return started;
    });
    const over = body.length > LIMITS.letterBody;
    changed.current ||= over || !result.ok;
    if (!result.ok) return result;
    version.current = result.data.savedAt;
    unanswered.current = [];
    setKept(body.trim() ? title : "");
    return over ? { ok: false, error: tooLong(body.length) } : result;
  }

  const keep = () =>
    now(() => {
      const to = unsent();
      return to && send(to);
    });

  function write(changes: Partial<LetterDraft>) {
    latest.current = { ...latest.current, ...changes };
    changed.current = true;
    setLetter(latest.current);
    soon(keep);
  }

  const isBehind = (now: Beginning["letter"]) =>
    (now?.id ?? null) !== id.current || (now?.updatedAt ?? "") !== version.current;

  return {
    letter,
    write,
    keep,
    kept,
    isBehind,
    pending: () => sending.current || unsent() !== null,
    saving,
  };
}
