import "server-only";
import type { SessionInfo, Viewer } from "@/lib/account/model";
import { calledBy } from "@/lib/account/names";
import { type Database, iso, type Row } from "./database";
import { hash, newRecoveryCode, newToken, normalizeRecoveryCode } from "./secrets";

/**
 * Sessions. The browser holds a random token in an httpOnly cookie; the
 * database holds its hash. A session ends after 30 days, after 14 days
 * without a visit, when the person signs out, or when the passkey that
 * opened it is removed.
 */
export const SESSION_DAYS = 30;
const IDLE_DAYS = 14;
/** A recovery session may only add a passkey, and only for a short while. */
const RECOVERY_MINUTES = 20;

export type SessionViewer = Viewer & { sessionId: string; passkeyId: string | null };

export async function openSession(
  db: Database,
  userId: string,
  options: { kind: "full" | "recovery"; passkeyId: string | null; agent: string },
): Promise<{ token: string; expiresAt: Date }> {
  const token = newToken();
  const minutes = options.kind === "full" ? SESSION_DAYS * 24 * 60 : RECOVERY_MINUTES;
  const [row] = await db.query<{ expires_at: Date }>(
    `insert into sessions (token_hash, user_id, passkey_id, kind, agent, expires_at)
     values ($1, $2, $3, $4, $5, now() + make_interval(mins => $6))
     returning expires_at`,
    [hash(token), userId, options.passkeyId, options.kind, options.agent.slice(0, 80), minutes],
  );
  await db.query("update users set last_seen_at = now() where id = $1", [userId]);
  return { token, expiresAt: new Date(row.expires_at) };
}

export async function readSession(db: Database, token: string): Promise<SessionViewer | null> {
  const [row] = await db.query<Row>(
    `select s.id as session_id, s.passkey_id, s.kind, s.verified_at, s.last_seen_at,
            u.id, u.name, u.email, u.reference, u.role, u.stage,
            u.onboarding_step, u.onboarded_at, u.created_at,
            p.answers ->> 'callName' as call_name
     from sessions s
     join users u on u.id = s.user_id
     left join plans p on p.user_id = u.id
     where s.token_hash = $1 and s.expires_at > now()
       and s.last_seen_at > now() - make_interval(days => $2)`,
    [hash(token), IDLE_DAYS],
  );
  if (!row) return null;
  // Note the visit, at most every ten minutes, so reading a page rarely writes.
  if (Date.now() - new Date(iso(row.last_seen_at)).getTime() > 600_000) {
    await db.query("update sessions set last_seen_at = now() where id = $1", [row.session_id]);
    await db.query("update users set last_seen_at = now() where id = $1", [row.id]);
  }
  const name = String(row.name);
  return {
    sessionId: String(row.session_id),
    passkeyId: row.passkey_id === null ? null : String(row.passkey_id),
    id: String(row.id),
    name,
    callName: calledBy(name, String(row.call_name ?? "")),
    email: String(row.email),
    reference: String(row.reference),
    role: row.role as Viewer["role"],
    stage: row.stage as Viewer["stage"],
    onboarded: row.onboarded_at !== null,
    onboardingStep: Number(row.onboarding_step),
    joinedAt: iso(row.created_at),
    sessionKind: row.kind as Viewer["sessionKind"],
    verifiedAt: iso(row.verified_at),
  };
}

export async function markVerified(db: Database, sessionId: string): Promise<void> {
  await db.query("update sessions set verified_at = now() where id = $1", [sessionId]);
}

export async function endSession(db: Database, token: string): Promise<void> {
  await db.query("delete from sessions where token_hash = $1", [hash(token)]);
}

export async function listSessions(
  db: Database,
  userId: string,
  currentSessionId: string,
): Promise<SessionInfo[]> {
  const rows = await db.query(
    `select id, agent, created_at, last_seen_at from sessions
     where user_id = $1 and expires_at > now()
       and last_seen_at > now() - make_interval(days => $2)
     order by last_seen_at desc`,
    [userId, IDLE_DAYS],
  );
  return rows.map((row) => ({
    id: String(row.id),
    agent: String(row.agent),
    current: row.id === currentSessionId,
    createdAt: iso(row.created_at),
    lastSeenAt: iso(row.last_seen_at),
  }));
}

/** Signs out everywhere but here. Returns how many sessions ended. */
export async function endOtherSessions(
  db: Database,
  userId: string,
  currentSessionId: string,
): Promise<number> {
  const rows = await db.query(
    "delete from sessions where user_id = $1 and id <> $2 returning id",
    [userId, currentSessionId],
  );
  return rows.length;
}

/* ───────────── The recovery code ───────────── */

/**
 * Makes a new recovery code and forgets the old one, and whatever someone had
 * begun with it. The code itself is returned once and never stored.
 */
export async function newRecovery(db: Database, userId: string): Promise<string> {
  const code = newRecoveryCode();
  await db.transaction(async (tx) => {
    await tx.query(
      `insert into recovery_codes (user_id, code_hash) values ($1, $2)
       on conflict (user_id) do update
         set code_hash = excluded.code_hash, created_at = now(), saved_at = null`,
      [userId, hash(code)],
    );
    await tx.query("delete from sessions where user_id = $1 and kind = 'recovery'", [userId]);
  });
  return code;
}

/** Notes that this code was saved. False when a newer one has replaced it, because then it opens nothing. */
export async function markRecoverySaved(db: Database, userId: string, shown: string): Promise<boolean> {
  const code = normalizeRecoveryCode(shown);
  const rows = await db.query(
    "update recovery_codes set saved_at = now() where user_id = $1 and code_hash = $2 returning user_id",
    [userId, code ? hash(code) : ""],
  );
  return rows.length === 1;
}

/**
 * Whose recovery code this is, or null. The code is not used up here but once a
 * new passkey is in place, so a prompt that is cancelled locks nobody out.
 */
export async function findRecovery(db: Database, typed: string): Promise<string | null> {
  const code = normalizeRecoveryCode(typed);
  if (!code) return null;
  const [row] = await db.query<{ user_id: string }>(
    "select user_id from recovery_codes where code_hash = $1",
    [hash(code)],
  );
  return row?.user_id ?? null;
}

/** Ends a recovery: the code is spent, and every session of the account is closed. */
export async function completeRecovery(db: Database, userId: string): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.query("delete from recovery_codes where user_id = $1", [userId]);
    await tx.query("delete from sessions where user_id = $1", [userId]);
  });
}
