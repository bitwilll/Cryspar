import "server-only";
import { LIMITS, type Voice, VOICE_CONSENT } from "@/lib/account/model";
import { isRecord, line, paragraph } from "@/lib/input";
import { type Database, iso, isoOrNull, type Row } from "./database";
import { InputError } from "./member";

/**
 * Members' own words, for the public site. A voice is published only when the
 * person wrote it themself, agreed to the exact statement in VOICE_CONSENT,
 * and an admin approved it. They can withdraw it at any time, and it leaves
 * the site at once. Nobody else can write one: the team has no way to add or
 * edit a quote, only to publish or decline it. And words by someone on the
 * team never appear, because a reader would take them for a member's.
 */
function toVoice(row: Row): Voice {
  return {
    id: String(row.id),
    quote: String(row.quote),
    displayName: String(row.display_name),
    connection: String(row.connection),
    state: row.state as Voice["state"],
    consentedAt: iso(row.consented_at),
    publishedAt: isoOrNull(row.published_at),
  };
}

export async function submitVoice(db: Database, userId: string, input: unknown): Promise<void> {
  const value = isRecord(input) ? input : {};
  const quote = paragraph(value.quote, LIMITS.quote);
  const displayName = line(value.displayName, LIMITS.name);
  const connection = line(value.connection, LIMITS.connection);
  if (quote.length < 20) throw new InputError("Please write a sentence or two.", "quote");
  if (displayName.length < 2) throw new InputError("Please say which name to show.", "displayName");
  if (connection.length < 3) {
    throw new InputError("Please say how you are connected to Cryspar.", "connection");
  }
  if (value.consent !== true) {
    throw new InputError("Please confirm that these are your words and may be published.", "consent");
  }
  await db.transaction(async (tx) => {
    // One at a time: a new submission replaces one still waiting.
    await tx.query("delete from voices where user_id = $1 and state = 'submitted'", [userId]);
    await tx.query(
      `insert into voices (user_id, quote, display_name, connection, consent)
       values ($1, $2, $3, $4, $5)`,
      [userId, quote, displayName, connection, VOICE_CONSENT],
    );
  });
}

export async function listOwnVoices(db: Database, userId: string): Promise<Voice[]> {
  const rows = await db.query(
    "select * from voices where user_id = $1 order by consented_at desc",
    [userId],
  );
  return rows.map(toVoice);
}

/**
 * Takes a voice back, whatever the team decided about it: one they declined or
 * took down could otherwise still be published. Returns whether it had been public.
 */
export async function withdrawVoice(
  db: Database,
  userId: string,
  id: string,
): Promise<{ found: boolean; wasPublic: boolean }> {
  const [row] = await db.query(
    `update voices set state = 'withdrawn', published_at = null
     where id = $1 and user_id = $2 and state <> 'withdrawn'
     returning (select v.state from voices v where v.id = $1) as before`,
    [id, userId],
  );
  return { found: Boolean(row), wasPublic: row?.before === "published" };
}

/**
 * The voices the public site shows: what each writer chose to show, and
 * whether they are a member, which Cryspar knows and the writer cannot set.
 * Someone who is still deciding is never presented as a member.
 */
export async function listPublishedVoices(
  db: Database,
): Promise<Array<Voice & { isMember: boolean }>> {
  const rows = await db.query(
    `select v.*, u.stage = 'member' as is_member from voices v join users u on u.id = v.user_id
     where v.state = 'published' and u.role = 'member'
     order by v.published_at desc limit 12`,
  );
  return rows.map((row) => ({ ...toVoice(row), isMember: Boolean(row.is_member) }));
}

export type VoiceForReview = Voice & {
  /** The exact statement the writer agreed to, as it read that day. */
  consent: string;
  memberId: string;
  memberName: string;
  memberStage: string;
  /** Written by someone on the team, so it cannot be published. */
  byTeam: boolean;
};

export async function listVoicesForReview(db: Database): Promise<VoiceForReview[]> {
  const rows = await db.query(
    `select v.*, u.name as member_name, u.stage as member_stage,
       u.role <> 'member' as by_team
     from voices v join users u on u.id = v.user_id
     order by (v.state = 'submitted') desc, v.consented_at desc limit 200`,
  );
  return rows.map((row) => ({
    ...toVoice(row),
    consent: String(row.consent),
    memberId: String(row.user_id),
    memberName: String(row.member_name),
    memberStage: String(row.member_stage),
    byTeam: Boolean(row.by_team),
  }));
}

/** Publishes or declines a voice that is waiting, or takes a published one down. Returns whose it is. */
export async function decideVoice(
  db: Database,
  id: string,
  decision: "published" | "declined",
): Promise<{ reference: string; done: "published" | "declined" | "taken-down" } | "by-team" | "not-found"> {
  const [voice] = await db.query<{ reference: string; role: string }>(
    `select u.reference, u.role from voices v join users u on u.id = v.user_id where v.id = $1`,
    [id],
  );
  if (!voice) return "not-found";
  if (decision === "published" && voice.role !== "member") return "by-team";
  const [before] = await db.query<{ state: string }>(
    `update voices set state = $2, published_at = case when $2 = 'published' then now() end
     from (select id, state from voices where id = $1 for update) before
     where voices.id = before.id and before.state <> 'withdrawn' returning before.state`,
    [id, decision],
  );
  if (!before) return "not-found";
  const takenDown = decision === "declined" && before.state === "published";
  return { reference: voice.reference, done: takenDown ? "taken-down" : decision };
}
