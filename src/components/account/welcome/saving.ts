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
import { isEmail, isPhone, line } from "@/lib/input";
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
/** For the actions of the portal that make its page anew. What is saved here stands on this one already. */
export const QUIET = true;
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

/** How someone leaves without pressing a button here: by a link to another page, or by turning to another window. */
type Leaving = "page" | "window";

/** One person, as far as this page knows about them. */
type Called = {
  /** Theirs from the first time anything about them is sent. */
  id: string | null;
  /** What is saved about them. Null as long as nothing is known to be. */
  saved: PersonDraft | null;
  /** Whether they were named for certain, and not only saved because the window went out of sight. */
  settled: boolean;
  /**
   * The names they may stand under: the one last heard of, and each that was sent since without an answer. Somebody
   * else can have been written over them in another window, and what is done here is not about whoever that is.
   */
  names: string[];
  /** What was sent and never answered. It may have got there all the same. A refusal changes nothing. */
  unanswered: Set<keyof PersonDraft>;
};
const nobody = (): Called => ({ id: null, saved: null, settled: false, names: [], unanswered: new Set() });

/**
 * Whoever is to be called first. Saved only when asked to: half a name is
 * nobody. But someone new is also saved when the window goes out of sight,
 * because a phone may never bring it back. The page gives them their id. It
 * would hear one from the server late on a slow connection, or never, and
 * then save the same person twice.
 *
 * Whoever is to go and whoever is written next are two people from the moment
 * the button is pressed. Nothing of the one, no number and no late answer,
 * passes to the other.
 */
export function usePerson(saved: Person | null) {
  const [person, setPerson] = useState(() => asSaved(saved ?? NOBODY));
  /** The name that is saved, which is the one the plan gives. */
  const [named, setNamed] = useState(person.name);
  const latest = useRef(person);
  /** Whom these fields are about. */
  const who = useRef<Called>(
    saved ? { ...nobody(), id: saved.id, saved: person, settled: true, names: [person.name] } : nobody(),
  );
  /** Whoever was to go and may still be on the list. */
  const going = useRef<Called[]>([]);
  const { sending, now } = useSaves();

  function describe(changes: Partial<PersonDraft>) {
    latest.current = { ...latest.current, ...changes };
    setPerson(latest.current);
  }

  /**
   * What of all that is `written` was changed here and is not saved for certain. The rest may be newer in the portal
   * by now. Whoever is `leaving` cannot be asked any more: without a name nobody is saved then, and half a number is
   * left out and costs nobody the name beside it. In another window they may only be looking up a number, in the
   * middle of a word. Whoever is named for certain is not changed by that.
   */
  function changes(written: PersonDraft, leaving?: Leaving): Partial<PersonDraft> {
    const { saved, settled, names, unanswered } = who.current;
    if (leaving && (!written.name || (leaving === "window" && settled))) return {};
    const changed: Partial<PersonDraft> = { ...written };
    for (const key of ABOUT_THEM) {
      if (written[key] === (saved ?? NOBODY)[key] && !unanswered.has(key)) delete changed[key];
    }
    // A part to play makes nobody, as long as nothing else is said about them.
    if (!saved && Object.keys(changed).join() === "role") return {};
    if (!leaving) return changed;
    const renamed = "name" in changed && names.some((name) => name !== written.name);
    for (const [key, isWhole] of [["phone", isPhone], ["email", isEmail]] as const) {
      if (!changed[key] || isWhole(written[key])) continue;
      // Under another name the old number does not stay either: it is not theirs.
      if (renamed && (saved?.[key] || unanswered.has(key))) changed[key] = "";
      else delete changed[key];
    }
    return changed;
  }
  const isNew = (written: PersonDraft, leaving?: Leaving) => Object.keys(changes(written, leaving)).length > 0;

  async function send(written: PersonDraft, leaving?: Leaving): Promise<Result<unknown>> {
    const them = who.current;
    const changed = changes(written, leaving);
    const sent = ABOUT_THEM.filter((key) => key in changed);
    const about = { ...(them.saved ?? NOBODY), ...changed };
    const id = (them.id ??= crypto.randomUUID());
    // Whoever is named here is the first to call. More about someone who was named before leaves that as it is.
    const first = them.saved === null || "name" in changed || undefined;
    // Taken off the list in another window meanwhile, whoever stands here is added again.
    const result = await withConfirmation(() =>
      savePerson({ ...changed, first }, id, { ...about, first }, them.names, QUIET),
    );
    if (result.ok) {
      them.saved = about;
      them.names = [about.name];
      sent.forEach((key) => them.unanswered.delete(key));
      setNamed(about.name);
    } else if (result.code === undefined) {
      them.names = [...new Set([...them.names, about.name])];
      sent.forEach((key) => them.unanswered.add(key));
    }
    return result;
  }

  /** From here on the fields are about somebody else. */
  function partWith() {
    if (who.current.id) going.current.push(who.current);
    who.current = nobody();
  }

  /** Takes everyone off the list who was to go. Without an answer they may still be on it, and it is tried again. */
  async function letGo(): Promise<Result<unknown>> {
    let result: Result<unknown> = DONE;
    for (const { id, names } of [...going.current]) {
      if (id) result = await withConfirmation(() => removePerson(id, names, QUIET));
      if (!result.ok && result.code !== "not-found") return result;
      going.current = going.current.filter((them) => them.id !== id);
    }
    setNamed(who.current.saved?.name ?? "");
    return result;
  }

  /**
   * Whether half a name was saved while the window was out of sight, and has been taken back since. Whoever stays
   * is still asked whose number it is that stands here without one.
   */
  function takenBack({ name, phone, email }: PersonDraft, leaving?: Leaving): boolean {
    if (who.current.settled || who.current.id === null || name) return false;
    return leaving !== undefined || !(phone || email);
  }

  /**
   * Saves what stands here at this moment. This can wait its turn, and the answer can be late. Whatever they come back
   * to and write in the meantime is not finished yet, and is saved when they say so.
   */
  async function keep(leaving?: Leaving): Promise<Result<unknown>> {
    const them = who.current;
    const written = asSaved(latest.current);
    const result = await now(() => {
      // Whoever was meant has been taken back while this waited its turn, and whoever stands here now is not confirmed.
      if (who.current !== them) return null;
      if (takenBack(written, leaving)) partWith();
      const rest = () => (isNew(written, leaving) ? send(written, leaving) : null);
      if (going.current.length === 0) return rest();
      // A list that has changed since is no reason to lose whoever is written here now.
      return letGo().then((gone) => (gone.ok || gone.code === "not-found" ? (rest() ?? DONE) : gone));
    });
    if (result.ok && leaving !== "window") them.settled = them.saved !== null;
    return result;
  }

  /** Takes them off the plan again, and whatever was written here without a name. */
  function drop(): Promise<Result<unknown>> {
    partWith();
    latest.current = NOBODY;
    setPerson(NOBODY);
    return now(() => (going.current.length > 0 ? letGo() : null));
  }

  /** Whether anything that stands here is not saved yet, or anyone who was to go may still be there. */
  const pending = () => sending.current || going.current.length > 0 || isNew(asSaved(latest.current));
  function isBehind(there: Person | null): boolean {
    const { id, saved } = who.current;
    if (!there || !saved) return Boolean(there ?? saved);
    return there.id !== id || ABOUT_THEM.some((key) => asSaved(there)[key] !== saved[key]);
  }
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
      const started = await startLetter(page, QUIET);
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
