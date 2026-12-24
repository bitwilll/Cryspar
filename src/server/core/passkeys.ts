import "server-only";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { LIMITS, type PasskeyInfo } from "@/lib/account/model";
import type { AuthSite } from "../env";
import { type Database, iso, type Row } from "./database";
import { hash, newReference, newToken } from "./secrets";

/**
 * Passkeys: signing up, signing in, proving it is still you, and adding or
 * removing a passkey.
 *
 * Every prompt is a "ceremony" kept on the server: a random challenge with a
 * purpose, good for ten minutes and for one answer. The page holds only an
 * unguessable token for it, which it sends back with the answer. Taking a
 * ceremony deletes it, so an answer cannot be replayed.
 *
 * Signing in never asks for an email address, and no answer here says whether
 * an address has an account.
 */

type Purpose = "sign-up" | "sign-in" | "confirm" | "add";

type Ceremony = {
  challenge: string;
  user_id: string | null;
  payload: Record<string, unknown>;
};

const CEREMONY_MINUTES = 10;

/** Something the person can act on. The message is shown to them as it is. */
export class PasskeyError extends Error {
  /** Set when the browser should be told to forget a passkey this site no longer knows. */
  readonly unknownPasskey: boolean;

  constructor(message: string, unknownPasskey = false) {
    super(message);
    this.unknownPasskey = unknownPasskey;
  }
}

const EXPIRED = "That took a little too long. Please try again.";
const NOT_VERIFIED = "The passkey could not be checked. Please try again.";

async function open(
  db: Database,
  purpose: Purpose,
  challenge: string,
  userId: string | null = null,
  payload: Record<string, unknown> = {},
): Promise<string> {
  // A prompt nobody answered can hold a name and an address, so it does not stay.
  await db.query("delete from ceremonies where expires_at < now()");
  const token = newToken();
  await db.query(
    `insert into ceremonies (token_hash, purpose, challenge, user_id, payload, expires_at)
     values ($1, $2, $3, $4, $5::jsonb, now() + make_interval(mins => $6))`,
    [hash(token), purpose, challenge, userId, JSON.stringify(payload), CEREMONY_MINUTES],
  );
  return token;
}

/** Takes a ceremony, once. The person it belongs to must match when there is one. */
async function take(
  db: Database,
  purpose: Purpose,
  token: string,
  userId: string | null = null,
): Promise<Ceremony> {
  const [row] = await db.query<Ceremony>(
    `delete from ceremonies
     where token_hash = $1 and purpose = $2 and user_id is not distinct from $3::uuid
       and expires_at > now()
     returning challenge, user_id, payload`,
    [hash(token), purpose, userId],
  );
  if (!row) throw new PasskeyError(EXPIRED);
  return row;
}

/* ───────────── Describing a passkey ───────────── */

/** Published identifiers of common passkey managers, only to name a passkey in the list. */
const MANAGERS: Record<string, string> = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": "Apple Passwords",
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": "Google Password Manager",
  "08987058-cadc-4b81-b6e1-30de50dcbe96": "Windows Hello",
  "9ddd1817-af5a-4672-a2b9-3e3dd95000a9": "Windows Hello",
  "6028b017-b1d4-4c02-b4b3-afcdafc96bb2": "Windows Hello",
  "bada5566-a7aa-401f-bd96-45619a55120d": "1Password",
  "d548826e-79b4-db40-a3d8-11116f7e8349": "Bitwarden",
  "531126d6-e717-415c-9320-3d9aa6981239": "Dashlane",
  "adce0002-35bc-c60a-648b-0b25f1f05503": "Chrome on Mac",
};

type Stored = {
  id: string;
  user_id: string;
  handle: string;
  credential_id: string;
  public_key: string;
  counter: number;
  transports: string[];
};

type NewPasskey = {
  credentialId: string;
  publicKey: string;
  counter: number;
  transports: string[];
  synced: boolean;
  label: string;
};

/**
 * No attestation is asked for, so a real answer is a few hundred characters.
 * A longer one can carry certificates that take minutes to work through.
 */
const LONGEST_ATTESTATION = 4096;

async function checkRegistration(
  site: AuthSite,
  challenge: string,
  response: RegistrationResponseJSON,
  agent: string,
): Promise<NewPasskey> {
  const attestation: unknown = response.response.attestationObject;
  if (typeof attestation !== "string" || attestation.length > LONGEST_ATTESTATION) {
    throw new PasskeyError(NOT_VERIFIED);
  }
  const result = await verifyRegistrationResponse({
    response,
    expectedChallenge: challenge,
    expectedOrigin: site.origin,
    expectedRPID: site.id,
    requireUserVerification: true,
  }).catch(() => null);
  if (!result?.verified) throw new PasskeyError(NOT_VERIFIED);
  const { credential, credentialBackedUp, aaguid } = result.registrationInfo;
  return {
    credentialId: credential.id,
    publicKey: Buffer.from(credential.publicKey).toString("base64url"),
    counter: credential.counter,
    transports: (credential.transports ?? []).slice(0, 8),
    synced: credentialBackedUp,
    label: MANAGERS[aaguid] ?? (agent || "Passkey"),
  };
}

async function store(db: Database, userId: string, passkey: NewPasskey): Promise<string> {
  const [row] = await db.query<{ id: string }>(
    `insert into passkeys (user_id, credential_id, public_key, counter, transports, synced, label)
     values ($1, $2, $3, $4, $5::jsonb, $6, $7)
     on conflict (credential_id) do nothing
     returning id`,
    [
      userId,
      passkey.credentialId,
      passkey.publicKey,
      passkey.counter,
      JSON.stringify(passkey.transports),
      passkey.synced,
      passkey.label,
    ],
  );
  if (!row) throw new PasskeyError("That passkey is already in use here. Try signing in with it.");
  return row.id;
}

/** Checks an answer to a sign-in or confirmation prompt and returns the passkey that gave it. */
async function checkAuthentication(
  db: Database,
  site: AuthSite,
  challenge: string,
  response: AuthenticationResponseJSON,
): Promise<Stored> {
  const [passkey] = await db.query<Stored & Row>(
    `select p.id, p.user_id, u.handle, p.credential_id, p.public_key, p.counter, p.transports
     from passkeys p join users u on u.id = p.user_id
     where p.credential_id = $1`,
    [String(response.id)],
  );
  if (!passkey) {
    throw new PasskeyError(
      "This passkey does not open an account here. It may belong to an account that was closed.",
      true,
    );
  }
  const handle = response.response.userHandle;
  if (handle && handle !== passkey.handle) throw new PasskeyError(NOT_VERIFIED);

  const result = await verifyAuthenticationResponse({
    response,
    expectedChallenge: challenge,
    expectedOrigin: site.origin,
    expectedRPID: site.id,
    requireUserVerification: true,
    credential: {
      id: passkey.credential_id,
      publicKey: new Uint8Array(Buffer.from(passkey.public_key, "base64url")),
      counter: passkey.counter,
      transports: passkey.transports,
    },
  }).catch(() => null);
  if (!result?.verified) throw new PasskeyError(NOT_VERIFIED);

  await db.query(
    "update passkeys set counter = $2, synced = $3, last_used_at = now() where id = $1",
    [passkey.id, result.authenticationInfo.newCounter, result.authenticationInfo.credentialBackedUp],
  );
  return passkey;
}

/* ───────────── Signing up ───────────── */

export async function beginSignUp(
  db: Database,
  site: AuthSite,
  person: { name: string; email: string },
): Promise<{ token: string; options: PublicKeyCredentialCreationOptionsJSON }> {
  const handle = newToken();
  const options = await generateRegistrationOptions({
    rpName: site.name,
    rpID: site.id,
    userID: new Uint8Array(Buffer.from(handle, "base64url")),
    userName: person.email,
    userDisplayName: person.name,
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  const token = await open(db, "sign-up", options.challenge, null, { ...person, handle });
  return { token, options };
}

/** `allowed` runs once the passkey has been checked, and may throw to stop the account being made. */
export async function finishSignUp(
  db: Database,
  site: AuthSite,
  token: string,
  response: RegistrationResponseJSON,
  agent: string,
  allowed?: () => Promise<void>,
): Promise<{ userId: string; passkeyId: string }> {
  const ceremony = await take(db, "sign-up", token);
  const passkey = await checkRegistration(site, ceremony.challenge, response, agent);
  await allowed?.();
  const { name, email, handle } = ceremony.payload as Record<string, string>;
  return db.transaction(async (tx) => {
    const [user] = await tx.query<{ id: string }>(
      "insert into users (handle, reference, name, email) values ($1, $2, $3, $4) returning id",
      [handle, newReference(), name, email],
    );
    await tx.query("insert into plans (user_id) values ($1)", [user.id]);
    return { userId: user.id, passkeyId: await store(tx, user.id, passkey) };
  });
}

/* ───────────── Signing in ───────────── */

export async function beginSignIn(
  db: Database,
  site: AuthSite,
): Promise<{ token: string; options: PublicKeyCredentialRequestOptionsJSON }> {
  const options = await generateAuthenticationOptions({
    rpID: site.id,
    userVerification: "required",
  });
  return { token: await open(db, "sign-in", options.challenge), options };
}

export async function finishSignIn(
  db: Database,
  site: AuthSite,
  token: string,
  response: AuthenticationResponseJSON,
): Promise<{ userId: string; passkeyId: string }> {
  const ceremony = await take(db, "sign-in", token);
  const passkey = await checkAuthentication(db, site, ceremony.challenge, response);
  return { userId: passkey.user_id, passkeyId: passkey.id };
}

/* ───────────── Confirming it is still you ───────────── */

export async function beginConfirm(
  db: Database,
  site: AuthSite,
  userId: string,
): Promise<{ token: string; options: PublicKeyCredentialRequestOptionsJSON }> {
  const passkeys = await db.query<{ credential_id: string; transports: string[] }>(
    "select credential_id, transports from passkeys where user_id = $1",
    [userId],
  );
  const options = await generateAuthenticationOptions({
    rpID: site.id,
    userVerification: "required",
    allowCredentials: passkeys.map((passkey) => ({
      id: passkey.credential_id,
      transports: passkey.transports,
    })),
  });
  return { token: await open(db, "confirm", options.challenge, userId), options };
}

export async function finishConfirm(
  db: Database,
  site: AuthSite,
  userId: string,
  token: string,
  response: AuthenticationResponseJSON,
): Promise<void> {
  const ceremony = await take(db, "confirm", token, userId);
  const passkey = await checkAuthentication(db, site, ceremony.challenge, response);
  if (passkey.user_id !== userId) {
    throw new PasskeyError("That passkey belongs to a different account.");
  }
}

/* ───────────── Adding, naming and removing ───────────── */

/** `recovering` is for someone who lost their passkeys: a full list must not keep them out. */
export async function beginAdd(
  db: Database,
  site: AuthSite,
  userId: string,
  { recovering = false } = {},
): Promise<{ token: string; options: PublicKeyCredentialCreationOptionsJSON }> {
  const [user] = await db.query<{ handle: string; name: string; email: string }>(
    "select handle, name, email from users where id = $1",
    [userId],
  );
  const existing = await db.query<{ credential_id: string; transports: string[] }>(
    "select credential_id, transports from passkeys where user_id = $1",
    [userId],
  );
  if (!recovering && existing.length >= LIMITS.passkeys) {
    throw new PasskeyError("Remove a passkey you no longer use before adding another.");
  }
  const options = await generateRegistrationOptions({
    rpName: site.name,
    rpID: site.id,
    userID: new Uint8Array(Buffer.from(user.handle, "base64url")),
    userName: user.email,
    userDisplayName: user.name,
    excludeCredentials: existing.map((passkey) => ({
      id: passkey.credential_id,
      transports: passkey.transports,
    })),
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  return { token: await open(db, "add", options.challenge, userId), options };
}

export async function finishAdd(
  db: Database,
  site: AuthSite,
  userId: string,
  token: string,
  response: RegistrationResponseJSON,
  agent: string,
): Promise<{ passkeyId: string }> {
  const ceremony = await take(db, "add", token, userId);
  const passkey = await checkRegistration(site, ceremony.challenge, response, agent);
  return { passkeyId: await store(db, userId, passkey) };
}

export async function listPasskeys(
  db: Database,
  userId: string,
  currentPasskeyId: string | null,
): Promise<PasskeyInfo[]> {
  const rows = await db.query(
    `select id, label, synced, created_at, last_used_at from passkeys
     where user_id = $1 order by created_at`,
    [userId],
  );
  return rows.map((row) => ({
    id: String(row.id),
    label: String(row.label),
    synced: Boolean(row.synced),
    current: row.id === currentPasskeyId,
    createdAt: iso(row.created_at),
    lastUsedAt: iso(row.last_used_at),
  }));
}

/** The account's passkeys as the browser knows them, to tell it which ones still count. */
export async function acceptedPasskeys(
  db: Database,
  userId: string,
): Promise<{ userID: string; allAcceptedCredentialIDs: string[] }> {
  const rows = await db.query<{ handle: string; credential_id: string }>(
    `select u.handle, p.credential_id from users u join passkeys p on p.user_id = u.id
     where u.id = $1`,
    [userId],
  );
  return {
    userID: rows[0]?.handle ?? "",
    allAcceptedCredentialIDs: rows.map((row) => row.credential_id),
  };
}

export async function renamePasskey(
  db: Database,
  userId: string,
  passkeyId: string,
  label: string,
): Promise<boolean> {
  const rows = await db.query(
    "update passkeys set label = $3 where id = $1 and user_id = $2 returning id",
    [passkeyId, userId, label],
  );
  return rows.length === 1;
}

/**
 * Removes a passkey and ends the sessions opened with it. Never the last one,
 * and never the one in use, so nobody can lock themself out by accident.
 */
export async function removePasskey(
  db: Database,
  userId: string,
  passkeyId: string,
  currentPasskeyId: string | null,
): Promise<"removed" | "in-use" | "last" | "not-found"> {
  if (passkeyId === currentPasskeyId) return "in-use";
  return db.transaction(async (tx) => {
    const rows = await tx.query<{ id: string }>(
      "select id from passkeys where user_id = $1 for update",
      [userId],
    );
    if (!rows.some((row) => row.id === passkeyId)) return "not-found";
    if (rows.length === 1) return "last";
    await tx.query("delete from passkeys where id = $1 and user_id = $2", [passkeyId, userId]);
    return "removed";
  });
}
