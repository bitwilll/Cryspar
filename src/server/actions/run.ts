import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { Result, ResultCode } from "@/lib/account/model";
import type { Database } from "../core/database";
import { allow, type LimitName, sweep, waitFor } from "../core/limits";
import { InputError } from "../core/member";
import { PasskeyError } from "../core/passkeys";
import { database } from "../database";
import { describe } from "../delivery";
import {
  clientAddress,
  getViewer,
  SENSITIVE_MINUTES,
  type Signed,
  TEAM_MINUTES,
  verifiedWithin,
} from "../viewer";

/**
 * What every action goes through. A Server Action is a public address: anyone
 * can call it with anything. So each one says here who may use it, and the
 * wrapper checks that before a line of it runs.
 */

export function ok(): Result;
export function ok<T>(data: T): Result<T>;
export function ok(data: unknown = null): Result<unknown> {
  return { ok: true, data };
}

export function refuse(error: string, code: ResultCode = "invalid"): Result<never> {
  return { ok: false, error, code };
}

const SIGNED_OUT = refuse("You have been signed out. Sign in again to carry on.", "signed-out");
const VERIFY = refuse("Confirm it is you with your passkey to carry on.", "verify-again");
export const GONE = refuse("That is no longer here. Reload the page to see what is.", "not-found");

/** For anyone, signed in or not: signing up, signing in, recovering. */
export async function asVisitor<T>(run: (db: Database) => Promise<Result<T>>): Promise<Result<T>> {
  try {
    const db = await database();
    if (!db) return refuse("Accounts are not open yet. Nothing was saved.", "closed");
    // Now and then, clear what has expired. Nobody waits for it to matter.
    if (Math.random() < 0.02) await sweep(db);
    return await run(db);
  } catch (failure) {
    unstable_rethrow(failure);
    if (failure instanceof InputError) {
      return { ok: false, error: failure.message, field: failure.field, code: "invalid" };
    }
    if (failure instanceof PasskeyError) {
      // Worth counting when someone looks into an attack. It says nothing about whom it concerned.
      console.warn(`A passkey was refused (${failure.unknownPasskey ? "not known here" : "not verified"})`);
      return refuse(failure.message, failure.unknownPasskey ? "unknown-passkey" : "invalid");
    }
    console.error(`An action failed (${describe(failure)})`);
    return refuse("Something went wrong on our side and nothing was changed. Please try again.");
  }
}

type Needs = {
  /** Ask for the passkey again unless it was used in the last few minutes. */
  fresh?: boolean;
  /** Which kind of session may do this. Only recovery steps say "recovery". */
  session?: "full" | "recovery";
};

/** For the signed-in person, about their own account. */
export async function asMember<T>(
  run: (signed: Signed) => Promise<Result<T>>,
  { fresh = false, session = "full" }: Needs = {},
): Promise<Result<T>> {
  return asVisitor(async (db) => {
    const viewer = await getViewer();
    if (!viewer || viewer.sessionKind !== session) return SIGNED_OUT;
    if (fresh && !verifiedWithin(viewer, SENSITIVE_MINUTES)) return VERIFY;
    return run({ db, viewer });
  });
}

/** For Cryspar's team. Anyone else gets the same answer as for something that does not exist. */
export async function asTeam<T>(
  run: (signed: Signed) => Promise<Result<T>>,
  { fresh = false, owner = false }: { fresh?: boolean; owner?: boolean } = {},
): Promise<Result<T>> {
  return asMember(async (signed) => {
    const { viewer } = signed;
    if (viewer.role === "member" || (owner && viewer.role !== "owner")) return GONE;
    if (!verifiedWithin(viewer, fresh ? SENSITIVE_MINUTES : TEAM_MINUTES)) return VERIFY;
    return run(signed);
  });
}

/** Counts an attempt from this address. Throws a message to show when there were too many. */
export async function limit(db: Database, name: LimitName, who?: string): Promise<void> {
  if (await allow(db, name, who ?? (await clientAddress()))) return;
  throw new InputError(`That was tried many times in a short while. ${waitFor(name)}`);
}
