import "server-only";
import {
  CONSULTATION_STATES,
  type Consultation,
  DOCUMENT_STATES,
  LIMITS,
  type MemberDocument,
  type Message,
  MILESTONE_STATES,
  MILESTONES,
  type Milestone,
  type Person,
  type Role,
  type Stage,
  STAGES,
} from "@/lib/account/model";
import { cut, isRecord, line, oneOf, paragraph } from "@/lib/input";
import { type Database, iso, isoOrNull, type Row } from "./database";
import {
  deleteAccount,
  InputError,
  listDocuments,
  listMessages,
  listMilestones,
  listPeople,
  markThreadRead,
  type Plan,
  readPlan,
} from "./member";
import { hash, newToken } from "./secrets";

/**
 * What Cryspar's team can see and change. Callers check the role first (see
 * src/server/viewer.ts); every change is written to the activity log.
 *
 * Letters are not here on purpose. The team can see how many letters a member
 * has, never a title or a word of one.
 */
export type Actor = { id: string; name: string; reference: string };

/**
 * Writes down what someone did. A name can be changed by the person who has
 * it, so their reference, which cannot, is kept beside it.
 */
export async function record(
  db: Database,
  actor: Actor,
  action: string,
  memberReference = "",
  detail = "",
): Promise<void> {
  await db.query(
    `insert into audit (actor, actor_reference, action, member_reference, detail)
     values ($1, $2, $3, $4, $5)`,
    [actor.name, actor.reference, action, memberReference, cut(detail, 300)],
  );
}

/* ───────────── Overview ───────────── */

export type AdminOverview = {
  members: number;
  joinedThisWeek: number;
  onboarded: number;
  newConsultations: number;
  unreadThreads: number;
  voicesWaiting: number;
  byStage: Record<Stage, number>;
  /** People who created an account, day by day, for the last 30 days. Oldest first. */
  joinedByDay: Array<{ day: string; count: number }>;
};

export async function readAdminOverview(db: Database): Promise<AdminOverview> {
  const [[totals], stages, days] = await Promise.all([
    db.query(
      `select
         (select count(*)::int from users) as members,
         (select count(*)::int from users where created_at > now() - interval '7 days') as week,
         (select count(*)::int from users where onboarded_at is not null) as onboarded,
         (select count(*)::int from consultations where state = 'new') as consultations,
         (select count(distinct user_id)::int from messages where sender = 'member' and read_at is null) as threads,
         (select count(*)::int from voices where state = 'submitted') as voices`,
    ),
    db.query("select stage, count(*)::int as count from users group by stage"),
    db.query(
      `select to_char(d.day, 'YYYY-MM-DD') as day, count(u.id)::int as count
       from generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') as d(day)
       left join users u on date_trunc('day', u.created_at) = d.day
       group by d.day order by d.day`,
    ),
  ]);
  const byStage = Object.fromEntries(STAGES.map((stage) => [stage.id, 0])) as Record<Stage, number>;
  for (const row of stages) byStage[row.stage as Stage] = Number(row.count);
  return {
    members: Number(totals.members),
    joinedThisWeek: Number(totals.week),
    onboarded: Number(totals.onboarded),
    newConsultations: Number(totals.consultations),
    unreadThreads: Number(totals.threads),
    voicesWaiting: Number(totals.voices),
    byStage,
    joinedByDay: days.map((row) => ({ day: String(row.day), count: Number(row.count) })),
  };
}

/* ───────────── Consultation requests ───────────── */

function toConsultation(row: Row): Consultation {
  return {
    id: String(row.id),
    memberId: row.user_id === null ? null : String(row.user_id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    country: String(row.country),
    interest: String(row.interest),
    message: String(row.message),
    state: oneOf(row.state, CONSULTATION_STATES) ?? "new",
    note: String(row.note),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

/**
 * Requests: the new ones first, by who has waited longest, so that a flood of
 * them can never push an earlier one off the list. Then the rest, latest
 * first. `state` limits the list to one state.
 */
export async function listConsultations(
  db: Database,
  filter: { state?: string } = {},
): Promise<Consultation[]> {
  const state = oneOf(filter.state, CONSULTATION_STATES);
  const rows = await db.query(
    `select * from consultations where ($1::text is null or state = $1)
     order by case when state = 'new' then created_at end nulls last, created_at desc limit 1000`,
    [state],
  );
  return rows.map(toConsultation);
}

export async function readConsultation(db: Database, id: string): Promise<Consultation | null> {
  const [row] = await db.query("select * from consultations where id = $1", [id]);
  return row ? toConsultation(row) : null;
}

/**
 * A note as it was sent, or null when it was not touched. Two people may have
 * the same thing open, so a change only carries what its writer changed, and
 * what a colleague wrote in the meantime stays.
 *
 * `noteFrom` is the note its writer started from. When another one stands
 * there by now, they are told, and what they send then comes without it.
 */
function noteIn(value: Record<string, unknown>, max: number, standing: string): string | null {
  if (value.note === undefined) return null;
  const note = paragraph(value.note, max);
  if (value.noteFrom === undefined || standing === note) return note;
  if (standing === paragraph(value.noteFrom, max)) return note;
  throw new InputError(
    standing
      ? `This note was changed since you opened it. Save again to put yours in the place of what it says now: “${standing}”`
      : "This note was removed since you opened it. Save again to keep yours.",
    "note",
  );
}

/** Whose request it is, for the log. Empty for a visitor without an account. */
const ASKED_BY = "coalesce((select u.reference from users u where u.id = consultations.user_id), '') as reference";

export async function saveConsultation(
  db: Database,
  actor: Actor,
  id: string,
  input: unknown,
): Promise<boolean> {
  const value = isRecord(input) ? input : {};
  const state = oneOf(value.state, CONSULTATION_STATES);
  if (!state && value.state !== undefined) {
    throw new InputError("Choose where this request stands.", "state");
  }
  return db.transaction(async (tx) => {
    const [before] = await tx.query<{ state: string; note: string }>(
      "select state, note from consultations where id = $1 for update",
      [id],
    );
    if (!before) return false;
    const [now] = await tx.query<{ state: string; note: string; reference: string }>(
      `update consultations set state = coalesce($2, state), note = coalesce($3, note), updated_at = now()
       where id = $1 returning state, note, ${ASKED_BY}`,
      [id, state, noteIn(value, LIMITS.note, before.note)],
    );
    if (now.state !== before.state) {
      await record(tx, actor, "consultation.updated", now.reference, `Marked ${now.state}`);
    } else if (now.note !== before.note) {
      await record(tx, actor, "consultation.noted", now.reference);
    }
    return true;
  });
}

/** Deletes a request for good: spam, or someone who asks to be forgotten. */
export async function removeConsultation(db: Database, actor: Actor, id: string): Promise<boolean> {
  const [gone] = await db.query<{ reference: string }>(
    `delete from consultations where id = $1 returning ${ASKED_BY}`,
    [id],
  );
  if (!gone) return false;
  await record(db, actor, "consultation.removed", gone.reference);
  return true;
}

/* ───────────── Members ───────────── */

export type MemberRow = {
  id: string;
  reference: string;
  name: string;
  email: string;
  role: Role;
  stage: Stage;
  onboarded: boolean;
  interest: string;
  unread: number;
  joinedAt: string;
  lastSeenAt: string;
};

/** A text as the search compares it: in small letters and without accents, so that "tomas" also finds Tomás. */
const plain = (text: string) =>
  String.raw`regexp_replace(normalize(lower(${text}), nfd), '[\u0300-\u036f]', '', 'g')`;

/** The newest accounts, 300 at most: at one stage, or with every word of `search` in their name, address or reference. */
export async function listMembers(
  db: Database,
  filter: { search?: string; stage?: string } = {},
): Promise<MemberRow[]> {
  const search = line(filter.search, 80);
  const stage = oneOf(filter.stage, STAGES);
  const rows = await db.query(
    `select u.*, p.answers ->> 'interest' as interest,
       (select count(*)::int from messages m
        where m.user_id = u.id and m.sender = 'member' and m.read_at is null) as unread
     from users u left join plans p on p.user_id = u.id
     where not exists (
         select 1 from unnest(string_to_array($1, ' ')) as word
         where position(${plain("word")} in ${plain("concat_ws(' ', u.name, u.email, u.reference)")}) = 0
       )
       and ($2::text is null or u.stage = $2)
     order by u.created_at desc limit 300`,
    [search, stage],
  );
  return rows.map((row) => ({
    id: String(row.id),
    reference: String(row.reference),
    name: String(row.name),
    email: String(row.email),
    role: row.role as Role,
    stage: row.stage as Stage,
    onboarded: row.onboarded_at !== null,
    interest: String(row.interest ?? ""),
    unread: Number(row.unread),
    joinedAt: iso(row.created_at),
    lastSeenAt: iso(row.last_seen_at),
  }));
}

export type MemberFile = {
  member: Omit<MemberRow, "interest" | "unread">;
  plan: Plan;
  people: Person[];
  milestones: Milestone[];
  documents: MemberDocument[];
  consultations: Consultation[];
  messages: Message[];
  /** How many letters they have. Never what the letters say. */
  letters: number;
  passkeys: number;
};

export async function readMemberFile(db: Database, id: string): Promise<MemberFile | null> {
  const [user] = await db.query("select * from users where id = $1", [id]);
  if (!user) return null;
  const [plan, people, milestones, documents, consultations, messages, [counts]] =
    await Promise.all([
      readPlan(db, id),
      listPeople(db, id),
      listMilestones(db, id),
      listDocuments(db, id),
      db.query("select * from consultations where user_id = $1 order by created_at desc", [id]),
      listMessages(db, id),
      db.query(
        `select (select count(*)::int from letters where user_id = $1) as letters,
                (select count(*)::int from passkeys where user_id = $1) as passkeys`,
        [id],
      ),
    ]);
  return {
    member: {
      id: String(user.id),
      reference: String(user.reference),
      name: String(user.name),
      email: String(user.email),
      role: user.role as Role,
      stage: user.stage as Stage,
      onboarded: user.onboarded_at !== null,
      joinedAt: iso(user.created_at),
      lastSeenAt: iso(user.last_seen_at),
    },
    plan,
    people,
    milestones,
    documents,
    consultations: consultations.map(toConsultation),
    messages,
    letters: Number(counts.letters),
    passkeys: Number(counts.passkeys),
  };
}

async function referenceOf(db: Database, id: string): Promise<string | null> {
  const [row] = await db.query<{ reference: string }>("select reference from users where id = $1", [
    id,
  ]);
  return row?.reference ?? null;
}

export async function setStage(
  db: Database,
  actor: Actor,
  memberId: string,
  input: unknown,
): Promise<boolean> {
  const stage = oneOf(input, STAGES);
  if (!stage) throw new InputError("Choose a stage.", "stage");
  const [row] = await db.query<{ reference: string }>(
    "update users set stage = $2 where id = $1 returning reference",
    [memberId, stage],
  );
  if (!row) return false;
  await record(db, actor, "member.stage", row.reference, `Moved to ${stage}`);
  return true;
}

/**
 * Closes a member's account, and everything in it, because they asked. `typed`
 * is their reference, written out by the person who does it. Someone on the
 * team has to leave the team first.
 */
export async function closeMember(
  db: Database,
  actor: Actor,
  memberId: string,
  typed: unknown,
): Promise<"closed" | "mismatch" | "on-team" | "not-found"> {
  const [member] = await db.query<{ reference: string; role: Role }>(
    "select reference, role from users where id = $1",
    [memberId],
  );
  if (!member) return "not-found";
  if (member.role !== "member") return "on-team";
  if (line(typed, 40).toUpperCase() !== member.reference) return "mismatch";
  await deleteAccount(db, memberId);
  // Without the reference: what is left in the log is that it was done, and by whom.
  await record(db, actor, "member.closed");
  return "closed";
}

export async function setMilestone(
  db: Database,
  actor: Actor,
  memberId: string,
  input: unknown,
): Promise<boolean> {
  const value = isRecord(input) ? input : {};
  const key = oneOf(value.id, MILESTONES);
  const state = oneOf(value.state, MILESTONE_STATES);
  if (!key || (!state && value.state !== undefined)) {
    throw new InputError("Choose a step and its state.", "state");
  }
  const reference = await referenceOf(db, memberId);
  if (!reference) return false;
  return db.transaction(async (tx) => {
    const [before = { state: "todo", note: "" }] = await tx.query<{ state: string; note: string }>(
      "select state, note from milestones where user_id = $1 and key = $2 for update",
      [memberId, key],
    );
    const [now] = await tx.query<{ state: string; note: string }>(
      `insert into milestones (user_id, key, state, note)
       values ($1, $2, coalesce($3, 'todo'), coalesce($4, ''))
       on conflict (user_id, key) do update
         set state = coalesce($3, milestones.state), note = coalesce($4, milestones.note),
           updated_at = case when coalesce($3, milestones.state) = milestones.state
             then milestones.updated_at else now() end
       returning state, note`,
      [memberId, key, state, noteIn(value, 300, before.note)],
    );
    if (now.state !== before.state) await record(tx, actor, "member.step", reference, `${key}: ${now.state}`);
    else if (now.note !== before.note) await record(tx, actor, "member.step", reference, `${key}: noted`);
    return true;
  });
}

export async function saveDocument(
  db: Database,
  actor: Actor,
  memberId: string,
  input: unknown,
  id: string | null = null,
): Promise<boolean> {
  const value = isRecord(input) ? input : {};
  // A new document needs a name and a state. A change to one names only what is new.
  const isNew = id === null;
  const name = isNew || value.name !== undefined ? line(value.name, 120) : null;
  const state = oneOf(value.state, DOCUMENT_STATES);
  if (name !== null && name.length < 2) throw new InputError("Name the document.", "name");
  if (!state && (isNew || value.state !== undefined)) {
    throw new InputError("Choose where the document stands.", "state");
  }
  const heldBy = value.heldBy === undefined ? null : line(value.heldBy, 120);
  const reference = await referenceOf(db, memberId);
  if (!reference) return false;
  return db.transaction(async (tx) => {
    type Paper = { name: string; held_by: string; state: string; note: string };
    const [before] = isNew
      ? []
      : await tx.query<Paper>(
          "select name, held_by, state, note from documents where user_id = $1 and id = $2 for update",
          [memberId, id],
        );
    if (!isNew && !before) return false;
    const fields = [memberId, name, heldBy, state, noteIn(value, 300, before?.note ?? "")];
    const [now] = isNew
      ? await tx.query<Paper>(
          `insert into documents (user_id, name, held_by, state, note)
           values ($1, $2, coalesce($3, ''), $4, coalesce($5, '')) returning name, held_by, state, note`,
          fields,
        )
      : await tx.query<Paper>(
          `update documents set name = coalesce($2, name), held_by = coalesce($3, held_by),
             state = coalesce($4, state), note = coalesce($5, note),
             updated_at = case
               when (coalesce($2, name), coalesce($3, held_by), coalesce($4, state), coalesce($5, note))
                 = (name, held_by, state, note) then updated_at else now() end
           where user_id = $1 and id = $6 returning name, held_by, state, note`,
          [...fields, id],
        );
    const moved = now.state !== before?.state;
    const changed = (["name", "held_by", "note"] as const).some((field) => now[field] !== before?.[field]);
    if (moved || changed) {
      await record(tx, actor, "member.document", reference, `${now.name}: ${moved ? now.state : "changed"}`);
    }
    return true;
  });
}

export async function removeDocument(
  db: Database,
  actor: Actor,
  memberId: string,
  id: string,
): Promise<boolean> {
  const [row] = await db.query<{ name: string }>(
    "delete from documents where user_id = $1 and id = $2 returning name",
    [memberId, id],
  );
  if (!row) return false;
  await record(db, actor, "member.document", (await referenceOf(db, memberId)) ?? "", `${row.name}: removed`);
  return true;
}

/* ───────────── Messages ───────────── */

export type ThreadRow = {
  memberId: string;
  reference: string;
  name: string;
  /** What they asked to be called, if they said. */
  callName: string;
  preview: string;
  from: Message["from"];
  unread: number;
  /** How the latest message without an answer begins. The team may have written since. */
  asks: string | null;
  /** When the oldest message without an answer was sent. */
  waitingSince: string | null;
  sentAt: string;
};

/** Conversations: those waiting for an answer first, by who has waited longest. */
export async function listThreads(db: Database): Promise<ThreadRow[]> {
  const rows = await db.query(
    `select u.id, u.reference, u.name, p.answers ->> 'callName' as call_name,
       last.body, last.sender, last.sent_at, waiting.unread, waiting.since, waiting.asks
     from users u left join plans p on p.user_id = u.id
     join lateral (
       select body, sender, sent_at from messages where user_id = u.id order by sent_at desc, id desc limit 1
     ) last on true
     join lateral (
       select count(*)::int as unread, min(sent_at) as since,
         (array_agg(body order by sent_at desc, id desc))[1] as asks
       from messages
       where user_id = u.id and sender = 'member' and read_at is null
     ) waiting on true
     order by waiting.since nulls last, last.sent_at desc limit 1000`,
  );
  return rows.map((row) => ({
    memberId: String(row.id),
    reference: String(row.reference),
    name: String(row.name),
    callName: String(row.call_name ?? ""),
    preview: cut(String(row.body), 160),
    from: row.sender as Message["from"],
    unread: Number(row.unread),
    asks: row.asks === null ? null : cut(String(row.asks), 160),
    waitingSince: isoOrNull(row.since),
    sentAt: iso(row.sent_at),
  }));
}

/**
 * Writes to a member. Returns where to tell them, and whether this is the
 * first reply they have not read, so they are told once and not for every line.
 */
export async function replyToMember(
  db: Database,
  actor: Actor,
  memberId: string,
  input: unknown,
): Promise<{ email: string; first: boolean } | null> {
  const body = paragraph(input, LIMITS.message);
  if (!body) throw new InputError("Write something first.", "body");
  const [member] = await db.query<{ reference: string; email: string }>(
    "select reference, email from users where id = $1",
    [memberId],
  );
  if (!member) return null;
  const [row] = await db.query<{ first: boolean }>(
    `insert into messages (user_id, sender, author, body) values ($1, 'team', $2, $3)
     returning not exists (
       select 1 from messages m where m.user_id = $1 and m.sender = 'team' and m.read_at is null
     ) as first`,
    [memberId, actor.name, body],
  );
  await record(db, actor, "member.message", member.reference);
  return { email: member.email, first: row.first };
}

/**
 * Takes a member's messages off the list without an answer, up to the last
 * one that was on screen. The log keeps who decided that they need none.
 */
export async function markAnswered(
  db: Database,
  actor: Actor,
  memberId: string,
  upTo: string,
): Promise<boolean> {
  const reference = await referenceOf(db, memberId);
  if (!reference) return false;
  if ((await markThreadRead(db, memberId, "team", upTo)) > 0) {
    await record(db, actor, "member.no-answer", reference);
  }
  return true;
}

/* ───────────── The team ───────────── */

export type TeamMember = { id: string; name: string; email: string; role: Role; lastSeenAt: string };
export type Invite = {
  id: string;
  role: Role;
  label: string;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
};

/**
 * An invitation counts while it is unused, in date, and made by someone who
 * is still an owner: nobody keeps a way in through one they made earlier.
 */
const OPEN_INVITE = `used_at is null and expires_at > now()
  and exists (select 1 from users where users.id = invites.created_by and users.role = 'owner')`;

export async function listTeam(db: Database): Promise<{ team: TeamMember[]; invites: Invite[] }> {
  const [team, invites] = await Promise.all([
    db.query(
      `select id, name, email, role, last_seen_at from users
       where role in ('admin', 'owner') order by (role = 'owner') desc, name`,
    ),
    db.query(`select * from invites where ${OPEN_INVITE} order by created_at desc`),
  ]);
  return {
    team: team.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      role: row.role as Role,
      lastSeenAt: iso(row.last_seen_at),
    })),
    invites: invites.map((row) => ({
      id: String(row.id),
      role: row.role as Role,
      label: String(row.label),
      createdAt: iso(row.created_at),
      expiresAt: iso(row.expires_at),
      usedAt: isoOrNull(row.used_at),
    })),
  };
}

const INVITE_DAYS = 3;

/** Makes a one-time invitation. The token is returned once; the database keeps its hash. */
export async function createInvite(db: Database, actor: Actor, input: unknown): Promise<string> {
  const value = isRecord(input) ? input : {};
  const role = value.role === "owner" ? "owner" : "admin";
  const label = line(value.label, 80);
  if (label.length < 2) throw new InputError("Say who the invitation is for.", "label");
  const token = newToken();
  await db.query(
    `insert into invites (token_hash, role, label, created_by, expires_at)
     values ($1, $2, $3, $4, now() + make_interval(days => $5))`,
    [hash(token), role, label, actor.id, INVITE_DAYS],
  );
  // Whom it is for stays with the invitation. The log outlives both, so it keeps no name.
  await record(db, actor, "team.invited", "", role);
  return token;
}

export async function revokeInvite(db: Database, actor: Actor, id: string): Promise<boolean> {
  const [row] = await db.query<{ role: Role }>(
    "delete from invites where id = $1 and used_at is null returning role",
    [id],
  );
  if (!row) return false;
  await record(db, actor, "team.invite-revoked", "", row.role);
  return true;
}

/** What an invitation offers, before it is accepted. */
export async function readInvite(db: Database, token: string): Promise<{ role: Role } | null> {
  const [row] = await db.query<{ role: Role }>(
    `select role from invites where token_hash = $1 and ${OPEN_INVITE}`,
    [hash(token)],
  );
  return row ?? null;
}

export async function acceptInvite(db: Database, actor: Actor, token: string): Promise<Role | null> {
  return db.transaction(async (tx) => {
    const [invite] = await tx.query<{ role: Role }>(
      `update invites set used_at = now() where token_hash = $1 and ${OPEN_INVITE} returning role`,
      [hash(token)],
    );
    if (!invite) return null;
    // An owner who opens an admin invitation stays an owner.
    await tx.query("update users set role = $2 where id = $1 and role <> 'owner'", [
      actor.id,
      invite.role,
    ]);
    await record(tx, actor, "team.joined", "", invite.role);
    return invite.role;
  });
}

/**
 * Makes the first owner. Works only while there is none, whatever code is
 * given, so the setup code is worthless afterwards.
 */
export async function claimOwnership(db: Database, actor: Actor): Promise<boolean> {
  return db.transaction(async (tx) => {
    await tx.query("select pg_advisory_xact_lock(196197)");
    const [owner] = await tx.query("select id from users where role = 'owner' limit 1");
    if (owner) return false;
    await tx.query("update users set role = 'owner' where id = $1", [actor.id]);
    await record(tx, actor, "team.owner", "", "First owner, with the setup code");
    return true;
  });
}

export async function hasOwner(db: Database): Promise<boolean> {
  const rows = await db.query("select 1 from users where role = 'owner' limit 1");
  return rows.length > 0;
}

/** Changes a team member's role, or removes them from the team. The last owner stays. */
export async function setRole(
  db: Database,
  actor: Actor,
  userId: string,
  role: Role,
): Promise<"done" | "last-owner" | "not-found"> {
  return db.transaction(async (tx) => {
    const owners = await tx.query<{ id: string }>(
      "select id from users where role = 'owner' for update",
    );
    if (role !== "owner" && owners.length === 1 && owners[0].id === userId) return "last-owner";
    const [row] = await tx.query<{ reference: string }>(
      "update users set role = $2 where id = $1 returning reference",
      [userId, role],
    );
    if (!row) return "not-found";
    // Someone who leaves the team, or steps down, has to sign in again.
    if (userId !== actor.id) await tx.query("delete from sessions where user_id = $1", [userId]);
    await record(tx, actor, "team.role", row.reference, role);
    return "done";
  });
}

/* ───────────── Activity ───────────── */

export type Activity = {
  id: string;
  at: string;
  /** The name they went by at the time. */
  actor: string;
  /** Theirs for good, whatever they call themself. */
  actorReference: string;
  /** The name they go by today, or null once their account is closed. */
  actorNow: string | null;
  action: string;
  /** Whom it is about. Empty for a visitor, or once their account is closed. */
  memberReference: string;
  memberId: string | null;
  memberName: string | null;
  detail: string;
};

/** The latest lines of the log: all of them, or those about one member. */
export async function listActivity(
  db: Database,
  limit = 200,
  about: string | null = null,
): Promise<Activity[]> {
  const rows = await db.query(
    `select a.*, u.name as actor_now, m.id as member_id, m.name as member_name from audit a
     left join users u on u.reference = a.actor_reference
     left join users m on m.reference = a.member_reference
     where $2::text is null or a.member_reference = $2
     order by a.id desc limit $1`,
    [limit, about],
  );
  return rows.map((row) => ({
    id: String(row.id),
    at: iso(row.at),
    actor: String(row.actor),
    actorReference: String(row.actor_reference),
    actorNow: row.actor_now === null ? null : String(row.actor_now),
    action: String(row.action),
    memberReference: String(row.member_reference),
    memberId: row.member_id === null ? null : String(row.member_id),
    memberName: row.member_name === null ? null : String(row.member_name),
    detail: String(row.detail),
  }));
}
