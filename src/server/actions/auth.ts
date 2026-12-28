"use server";

import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { refresh, updateTag } from "next/cache";
import { LIMITS, type PasskeyInfo, type Result } from "@/lib/account/model";
import { safeNext } from "@/lib/account/routes";
import { isId, isRecord, line } from "@/lib/input";
import { cleanPerson, deleteAccount } from "../core/member";
import * as passkeys from "../core/passkeys";
import * as sessions from "../core/sessions";
import { currentSite, deviceName, endBrowserSession, startBrowserSession } from "../viewer";
import { VOICES_TAG } from "../voices";
import { asMember, asVisitor, GONE, limit, ok, refuse } from "./run";

/**
 * Signing up, signing in and looking after passkeys. Each prompt takes two
 * calls: start… returns what the browser needs to show it, complete… checks
 * the answer. The browser half is in src/lib/account/passkey.ts; components
 * use that and not these.
 */

type Creation = { ceremony: string; options: PublicKeyCredentialCreationOptionsJSON };
type Request = { ceremony: string; options: PublicKeyCredentialRequestOptionsJSON };

type Answer<T> = { ceremony: string; response: T };

/** What came back from the browser, in the right shape or not at all. The checks that matter come after. */
function answer<T>(input: Answer<T>): Answer<T> {
  const value: unknown = input;
  if (
    !isRecord(value) ||
    typeof value.ceremony !== "string" ||
    !isRecord(value.response) ||
    typeof value.response.id !== "string" ||
    !isRecord(value.response.response)
  ) {
    throw new passkeys.PasskeyError("The passkey could not be read. Please try again.");
  }
  return input;
}

/* ───────────── Sign up ───────────── */

export async function startSignUp(input: {
  name: string;
  email: string;
}): Promise<Result<Creation>> {
  return asVisitor(async (db) => {
    const person = cleanPerson(input);
    await limit(db, "ceremony");
    const { token, options } = await passkeys.beginSignUp(db, await currentSite(), person);
    return ok({ ceremony: token, options });
  });
}

export async function completeSignUp(
  input: Answer<RegistrationResponseJSON>,
): Promise<Result<{ next: string }>> {
  return asVisitor(async (db) => {
    const { ceremony, response } = answer(input);
    const { userId, passkeyId } = await passkeys.finishSignUp(
      db,
      await currentSite(),
      ceremony,
      response,
      await deviceName(),
      // Only accounts that are really made count, so junk from a shared address locks nobody out.
      () => limit(db, "sign-up"),
    );
    await startBrowserSession(db, userId, "full", passkeyId);
    return ok({ next: "/welcome" });
  });
}

/* ───────────── Sign in and out ───────────── */

export async function startSignIn(): Promise<Result<Request>> {
  return asVisitor(async (db) => {
    await limit(db, "ceremony");
    const { token, options } = await passkeys.beginSignIn(db, await currentSite());
    return ok({ ceremony: token, options });
  });
}

export async function completeSignIn(
  input: Answer<AuthenticationResponseJSON> & { next?: string },
): Promise<Result<{ next: string }>> {
  return asVisitor(async (db) => {
    const { ceremony, response } = answer(input);
    const { userId, passkeyId } = await passkeys.finishSignIn(
      db,
      await currentSite(),
      ceremony,
      response,
    );
    await startBrowserSession(db, userId, "full", passkeyId);
    const [user] = await db.query<{ role: string; onboarded_at: Date | null }>(
      "select role, onboarded_at from users where id = $1",
      [userId],
    );
    const home =
      user.role !== "member" ? "/admin" : user.onboarded_at === null ? "/welcome" : "/portal";
    return ok({ next: safeNext(input.next) ?? home });
  });
}

/** Works without a database, so nobody is ever stuck signed in. */
export async function signOut(): Promise<Result> {
  await endBrowserSession();
  return ok();
}

export async function endOtherSessions(): Promise<Result<{ ended: number }>> {
  return asMember(async ({ db, viewer }) => {
    const ended = await sessions.endOtherSessions(db, viewer.id, viewer.sessionId);
    refresh();
    return ok({ ended });
  });
}

/* ───────────── Confirm it is still you ───────────── */

export async function startConfirm(): Promise<Result<Request>> {
  return asMember(async ({ db, viewer }) => {
    await limit(db, "ceremony", viewer.id);
    const { token, options } = await passkeys.beginConfirm(db, await currentSite(), viewer.id);
    return ok({ ceremony: token, options });
  });
}

export async function completeConfirm(input: Answer<AuthenticationResponseJSON>): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    const { ceremony, response } = answer(input);
    await passkeys.finishConfirm(db, await currentSite(), viewer.id, ceremony, response);
    await sessions.markVerified(db, viewer.sessionId);
    return ok();
  });
}

/* ───────────── Passkeys ───────────── */

export async function startNewPasskey(): Promise<Result<Creation>> {
  return asMember(
    async ({ db, viewer }) => {
      await limit(db, "ceremony", viewer.id);
      const { token, options } = await passkeys.beginAdd(db, await currentSite(), viewer.id);
      return ok({ ceremony: token, options });
    },
    { fresh: true },
  );
}

export async function completeNewPasskey(input: Answer<RegistrationResponseJSON>): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    const { ceremony, response } = answer(input);
    await passkeys.finishAdd(
      db,
      await currentSite(),
      viewer.id,
      ceremony,
      response,
      await deviceName(),
    );
    refresh();
    return ok();
  });
}

export async function renamePasskey(id: string, label: string): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    const name = line(label, LIMITS.passkeyName);
    if (!name) return { ok: false, error: "Give the passkey a name.", field: "label", code: "invalid" };
    if (!isId(id) || !(await passkeys.renamePasskey(db, viewer.id, id, name))) return GONE;
    refresh();
    return ok();
  });
}

/** Returns what the browser needs to forget its own copy of the passkey. */
export async function removePasskey(
  id: string,
): Promise<Result<{ rpID: string; userID: string; allAcceptedCredentialIDs: string[] }>> {
  return asMember(
    async ({ db, viewer }) => {
      if (!isId(id)) return GONE;
      const outcome = await passkeys.removePasskey(db, viewer.id, id, viewer.passkeyId);
      if (outcome === "not-found") return GONE;
      if (outcome === "in-use") {
        return refuse("This is the passkey you signed in with. Sign in with another one to remove it.");
      }
      if (outcome === "last") {
        return refuse("This is your only passkey. Add another before you remove it.");
      }
      refresh();
      const left = await passkeys.acceptedPasskeys(db, viewer.id);
      return ok({ rpID: (await currentSite()).id, ...left });
    },
    { fresh: true },
  );
}

/* ───────────── The recovery code ───────────── */

/** Makes a new code and forgets the old one. It is shown once: only its hash is kept. */
export async function createRecoveryCode(): Promise<Result<{ code: string }>> {
  return asMember(
    async ({ db, viewer }) => ok({ code: await sessions.newRecovery(db, viewer.id) }),
    { fresh: true },
  );
}

/** `code` is the one on their screen, which another window may have replaced since. `quiet` is for onboarding, as in member.ts. */
export async function confirmRecoverySaved(code: string, quiet = false): Promise<Result> {
  return asMember(async ({ db, viewer }) => {
    if (!(await sessions.markRecoverySaved(db, viewer.id, line(code, 80)))) {
      return refuse(
        "A newer recovery code has replaced this one, so this one opens nothing now. Reload the page to go on.",
        "not-found",
      );
    }
    if (!quiet) refresh();
    return ok();
  });
}

/** Opens a short session that can do one thing: add a new passkey. */
export async function redeemRecoveryCode(code: string): Promise<Result> {
  return asVisitor(async (db) => {
    await limit(db, "recovery");
    const userId = await sessions.findRecovery(db, line(code, 80));
    if (!userId) {
      return refuse("That code does not match an account. Check each letter and try again.");
    }
    await startBrowserSession(db, userId, "recovery", null);
    return ok();
  });
}

export async function startRecoveryPasskey(): Promise<Result<Creation>> {
  return asMember(
    async ({ db, viewer }) => {
      await limit(db, "ceremony", viewer.id);
      const { token, options } = await passkeys.beginAdd(db, await currentSite(), viewer.id, {
        recovering: true,
      });
      return ok({ ceremony: token, options });
    },
    { session: "recovery" },
  );
}

/**
 * The new passkey is in place: spend the code, close every old session, and
 * issue a new code. The passkeys from before still open the account, so they
 * come back too, for the person to remove the ones they no longer have.
 */
export async function completeRecoveryPasskey(
  input: Answer<RegistrationResponseJSON>,
): Promise<Result<{ code: string; older: PasskeyInfo[] }>> {
  return asMember(
    async ({ db, viewer }) => {
      const { ceremony, response } = answer(input);
      const { passkeyId } = await passkeys.finishAdd(
        db,
        await currentSite(),
        viewer.id,
        ceremony,
        response,
        await deviceName(),
      );
      await sessions.completeRecovery(db, viewer.id);
      await startBrowserSession(db, viewer.id, "full", passkeyId);
      const all = await passkeys.listPasskeys(db, viewer.id, passkeyId);
      return ok({
        code: await sessions.newRecovery(db, viewer.id),
        older: all.filter((passkey) => !passkey.current),
      });
    },
    { session: "recovery" },
  );
}

/* ───────────── Closing an account ───────────── */

/** Deletes the account and everything in it. `typed` is what the person wrote to confirm. */
export async function closeAccount(typed: string): Promise<Result> {
  return asMember(
    async ({ db, viewer }) => {
      if (line(typed, LIMITS.name).toLowerCase() !== "delete my account") {
        return { ok: false, error: "Type “delete my account” to confirm.", field: "typed", code: "invalid" };
      }
      if ((await deleteAccount(db, viewer.id)) === "last-owner") {
        return refuse("You are the only owner. Make someone else an owner first.");
      }
      // Anything of theirs on the public site goes with the account.
      updateTag(VOICES_TAG);
      await endBrowserSession();
      return ok();
    },
    { fresh: true },
  );
}
