"use server";

import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import type { Beginning, Kept, LegacyDraft, PlanAnswers, Result } from "@/lib/account/model";
import { isId, isRecord } from "@/lib/input";
import { record } from "../core/admin";
import { cleanConsultation, storeConsultation } from "../core/consultations";
import * as member from "../core/member";
import { submitVoice as storeVoice, withdrawVoice as takeBackVoice } from "../core/voices";
import { announceMessage, deliverConsultation } from "../delivery";
import { VOICES_TAG } from "../voices";
import { asMember, GONE, limit, ok, refuse } from "./run";

/**
 * What a member can change in their own account. Autosaving actions return
 * without refreshing the page, because the editor already shows what was
 * saved, and the pages they come to next are read anew (useAutosave.ts). The
 * others refresh it, so that every part of the page agrees. Onboarding holds
 * what it shows by itself and asks them to be `quiet`. The page made anew comes
 * after the answer, and there someone can go on to the portal at that very
 * moment and cut it off in the middle, which React takes for a fault.
 */

/* ───────────── The plan ───────────── */

/** Saves some answers, and how far onboarding has come. Used by onboarding, step by step. */
export async function saveAnswers(
  changes: Partial<PlanAnswers>,
  step?: number,
): Promise<Result<PlanAnswers>> {
  return asMember(async ({ db, viewer }) => {
    const answers = await member.saveAnswers(db, viewer.id, isRecord(changes) ? changes : {});
    if (typeof step === "number") await member.saveOnboardingStep(db, viewer.id, step);
    return ok(answers);
  });
}

/** What onboarding shows, for a page of it that was left open and may be behind by now. */
export async function readBeginning(): Promise<Result<Beginning>> {
  return asMember(async ({ db, viewer }) => ok(await member.readBeginning(db, viewer.id)));
}

export async function finishOnboarding(): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    await member.finishOnboarding(db, viewer.id);
    return ok();
  });
}

/** The same answers, changed later from the plan page. */
export async function updatePlan(changes: Partial<PlanAnswers>): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    await member.saveAnswers(db, viewer.id, isRecord(changes) ? changes : {});
    refresh();
    return ok();
  });
}

/** `known` is every version this window has shown or sent, so that it never saves over another window's. */
export async function saveWishes(wishes: string, known: string[]): Promise<Result<Kept<string>>> {
  return asMember(async ({ db, viewer }) =>
    ok(await member.saveWishes(db, viewer.id, wishes, known)),
  );
}

export async function saveLegacy(
  draft: LegacyDraft,
  known: LegacyDraft[],
): Promise<Result<Kept<LegacyDraft>>> {
  return asMember(async ({ db, viewer }) =>
    ok(await member.saveLegacy(db, viewer.id, draft, known)),
  );
}

export async function saveProfile(input: { name?: string; email?: string }): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    const name = await member.saveProfile(db, viewer.id, input);
    // The activity log names people, so it also says when someone on the team changes their name.
    if (viewer.role !== "member" && name !== viewer.name) {
      await record(db, viewer, "team.renamed", "", name);
    }
    refresh();
    return ok();
  });
}

/* ───────────── People ───────────── */

export type PersonInput = {
  name: string;
  role: string;
  relationship: string;
  email: string;
  phone: string;
  knows: boolean;
  first: boolean;
};

/**
 * A page can be older than the list. Someone can have been taken off it, or, in onboarding, somebody else
 * written over them, who then has their id. So a page also says which `names` it knows them by, and whoever
 * else stands there now is left alone.
 */
const LIST_CHANGED = refuse(
  "Your list has changed since this page was opened. Reload the page to see who is on it now.",
  "not-found",
);

/**
 * For someone on the list, `input` is what was changed, and the rest stays as it is saved. `anew` is whom
 * to add under this id if they are not on the list, or not any more. The page gives someone new their id, so
 * that they are added once, however often this is sent.
 */
export async function savePerson(
  input: Partial<PersonInput>,
  id: string,
  anew?: Partial<PersonInput>,
  names?: string[],
  quiet = false,
): Promise<Result<{ id: string }>> {
  return asMember(async ({ db, viewer }) => {
    if (!isId(id) || !(await member.savePerson(db, viewer.id, input, id, anew, names))) return LIST_CHANGED;
    if (!quiet) refresh();
    return ok({ id });
  });
}

/** The two things most often said about someone. Whatever else is saved about them stays. */
export async function markPerson(
  id: string,
  mark: "knows" | "first",
  names?: string[],
): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    if (!isId(id) || (mark !== "knows" && mark !== "first")) return LIST_CHANGED;
    if (!(await member.markPerson(db, viewer.id, id, mark, names))) return LIST_CHANGED;
    refresh();
    return ok();
  });
}

export async function removePerson(id: string, names?: string[], quiet = false): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    if (!isId(id)) return LIST_CHANGED;
    const removed = await member.removePerson(db, viewer.id, id, names);
    // Whoever is not there was taken off before: in another window, or by this very request, sent twice.
    const isThere = async () => (await member.listPeople(db, viewer.id)).some((person) => person.id === id);
    if (!removed && (await isThere())) return LIST_CHANGED;
    if (!quiet) refresh();
    return ok();
  });
}

/* ───────────── Letters ───────────── */

export type LetterInput = { to: string; toName: string; title: string; body: string };

export async function startLetter(
  input: Partial<LetterInput>,
  quiet = false,
): Promise<Result<{ id: string; savedAt: string }>> {
  return asMember(async ({ db, viewer }) => {
    await limit(db, "letter", viewer.id);
    const started = await member.startLetter(db, viewer.id, input);
    if (!quiet) refresh();
    return ok(started);
  });
}

/**
 * Saves while someone writes. Returns when it was saved, which is its version.
 * `since` is the version these words build on, and a newer one is never replaced.
 */
export async function saveLetter(
  id: string,
  input: LetterInput,
  since: string,
): Promise<Result<{ savedAt: string }>> {
  return asMember(async ({ db, viewer }) => {
    const savedAt = isId(id) ? await member.saveLetter(db, viewer.id, id, input, since) : null;
    return savedAt
      ? ok({ savedAt })
      : refuse("This letter is closed or no longer here, so nothing was saved.", "not-found");
  });
}

export async function setLetterSealed(id: string, sealed: boolean): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    if (!isId(id) || !(await member.setLetterSealed(db, viewer.id, id, sealed === true))) return GONE;
    refresh();
    return ok();
  });
}

export async function removeLetter(id: string): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    if (!isId(id) || !(await member.removeLetter(db, viewer.id, id))) return GONE;
    refresh();
    return ok();
  });
}

/* ───────────── Talking with Cryspar ───────────── */

export async function sendMessage(body: string): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    await limit(db, "message", viewer.id);
    const first = await member.sendMessage(db, viewer.id, body);
    if (first) after(() => announceMessage(viewer.id, viewer.reference));
    refresh();
    return ok();
  });
}

/** `upTo` is the last message that was on screen. */
export async function markMessagesRead(upTo: string): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    if (!isId(upTo)) return GONE;
    await member.markThreadRead(db, viewer.id, "member", upTo);
    refresh();
    return ok();
  });
}

export type ConsultationInput = {
  phone: string;
  country: string;
  interest: string;
  message: string;
  consent: boolean;
};

/** Asks for a private consultation under the name and email of the account. */
export async function requestConsultation(input: ConsultationInput): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    const request = cleanConsultation({
      ...(isRecord(input) ? input : {}),
      name: viewer.name,
      email: viewer.email,
    });
    // By address as well, or one person could open many accounts and ask from each.
    await limit(db, "consultation");
    await limit(db, "consultation", viewer.id);
    await storeConsultation(db, request, viewer.id);
    after(() => deliverConsultation(request));
    refresh();
    return ok();
  });
}

/* ───────────── A voice for the public site ───────────── */

export type VoiceInput = {
  quote: string;
  displayName: string;
  connection: string;
  consent: boolean;
};

export async function submitVoice(input: VoiceInput): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    await limit(db, "voice", viewer.id);
    await storeVoice(db, viewer.id, input);
    refresh();
    return ok();
  });
}

/** Takes someone's words off the site at once. */
export async function withdrawVoice(id: string): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    if (!isId(id)) return GONE;
    const { found, wasPublic } = await takeBackVoice(db, viewer.id, id);
    if (!found) return GONE;
    if (wasPublic) updateTag(VOICES_TAG);
    refresh();
    return ok();
  });
}
