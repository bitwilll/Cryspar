import "server-only";
import {
  type Beginning,
  DOCUMENT_STATES,
  EMPTY_ANSWERS,
  EMPTY_LEGACY,
  FOR_WHOM,
  type Heir,
  type Kept,
  type LegacyDraft,
  LETTER_TO,
  type Letter,
  type LetterSummary,
  LIMITS,
  type MemberDocument,
  type Message,
  MILESTONES,
  type Milestone,
  type MilestoneState,
  type OwnStep,
  PACE,
  PERSON_ROLES,
  type Person,
  type PlanAnswers,
  REASONS,
  TRAVEL,
} from "@/lib/account/model";
import { isEmpty } from "@/lib/account/legacy";
import { cut, isEmail, isPhone, isRecord, line, oneOf, paragraph } from "@/lib/input";
import { type Database, iso, isoOrNull, type Row } from "./database";

/**
 * Everything a member keeps in their portal. Each function takes the member's
 * id from the session, never from the request, and every query is limited to
 * that id, so one member can never reach another's records.
 */

/** A message about one field, shown beside it. */
export class InputError extends Error {
  readonly field: string | undefined;

  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
  }
}

/**
 * Makes requests for one account wait for each other until the transaction
 * ends. Counting and then adding is only a limit when nobody can add in between.
 */
async function oneAtATime(tx: Database, userId: string): Promise<void> {
  await tx.query("select 1 from users where id = $1 for update", [userId]);
}

/**
 * For how long the same thing, sent once more, is the one that is here already.
 * A browser repeats a request by itself when the connection breaks off before
 * the answer, and people do when the page tells them that no answer came.
 */
const REPEATED = "10 minutes";

/* ───────────── Name and address ───────────── */

export function cleanPerson(input: unknown): { name: string; email: string } {
  const value = isRecord(input) ? input : {};
  const name = line(value.name, LIMITS.name);
  const email = line(value.email, LIMITS.email);
  if (name.length < 2) throw new InputError("Please enter your name.", "name");
  if (!isEmail(email)) throw new InputError("Please enter an email address we can reach you at.", "email");
  return { name, email };
}

/**
 * Changes the name, the address or both, and leaves alone what `input` leaves out. Returns the name as it
 * is kept. A new address also goes to the open requests that carried the old one, because that is where
 * the team writes.
 */
export async function saveProfile(db: Database, userId: string, input: unknown): Promise<string> {
  const value = isRecord(input) ? input : {};
  return db.transaction(async (tx) => {
    const [before] = await tx.query("select name, email from users where id = $1 for update", [userId]);
    const { name, email } = cleanPerson({
      name: value.name ?? before?.name,
      email: value.email ?? before?.email,
    });
    if (!before) return name;
    await tx.query("update users set name = $2, email = $3 where id = $1", [userId, name, email]);
    await tx.query(
      "update consultations set email = $3 where user_id = $1 and email = $2 and state <> 'closed'",
      [userId, before.email, email],
    );
    return name;
  });
}

/* ───────────── The plan ───────────── */

const TIERS = ["horizon", "meridian", "continuum", "undecided"] as const;

/** Whatever was stored or sent, as a complete and valid set of answers. */
export function cleanAnswers(input: unknown): PlanAnswers {
  const value = isRecord(input) ? input : {};
  const reasons = Array.isArray(value.reasons) ? value.reasons : [];
  return {
    callName: line(value.callName, LIMITS.callName),
    country: line(value.country, LIMITS.country),
    forWhom: oneOf(value.forWhom, FOR_WHOM),
    travel: oneOf(value.travel, TRAVEL),
    reasons: REASONS.map((reason) => reason.id).filter((id) => reasons.includes(id)),
    ownWords: paragraph(value.ownWords, LIMITS.ownWords),
    interest: oneOf(value.interest, TIERS),
    pace: oneOf(value.pace, PACE),
  };
}

export type Plan = { answers: PlanAnswers; wishes: string; legacy: LegacyDraft; updatedAt: string };

export async function readPlan(db: Database, userId: string): Promise<Plan> {
  const [row] = await db.query(
    "select answers, wishes, legacy, updated_at from plans where user_id = $1",
    [userId],
  );
  return {
    answers: { ...EMPTY_ANSWERS, ...cleanAnswers(row?.answers) },
    wishes: String(row?.wishes ?? ""),
    legacy: { ...EMPTY_LEGACY, ...cleanLegacy(row?.legacy) },
    updatedAt: row ? iso(row.updated_at) : new Date(0).toISOString(),
  };
}

/** Saves the answers that were sent and keeps the others. */
export async function saveAnswers(
  db: Database,
  userId: string,
  changes: Partial<PlanAnswers>,
): Promise<PlanAnswers> {
  return db.transaction(async (tx) => {
    const [row] = await tx.query("select answers from plans where user_id = $1 for update", [userId]);
    const answers = cleanAnswers({ ...cleanAnswers(row?.answers), ...changes });
    await tx.query(
      `insert into plans (user_id, answers) values ($1, $2::jsonb)
       on conflict (user_id) do update set answers = excluded.answers, updated_at = now()`,
      [userId, JSON.stringify(answers)],
    );
    return answers;
  });
}

/** Remembers how far onboarding has come. It never moves back. */
export async function saveOnboardingStep(db: Database, userId: string, step: number): Promise<void> {
  const safe = Math.min(20, Math.max(0, Math.trunc(step) || 0));
  await db.query(
    "update users set onboarding_step = greatest(onboarding_step, $2) where id = $1",
    [userId, safe],
  );
}

export async function finishOnboarding(db: Database, userId: string): Promise<void> {
  await db.query("update users set onboarded_at = coalesce(onboarded_at, now()) where id = $1", [
    userId,
  ]);
}

/**
 * Whether a window may save over what is in the database: only when that is
 * something it has shown or sent before (`known`). What another window wrote
 * in the meantime is not lost to an old page that was left open.
 */
function mayReplace<T>(kept: T, next: T, known: unknown, clean: (value: unknown) => T): boolean {
  const seen = Array.isArray(known) ? known.slice(0, 5).map((one) => clean(one)) : [];
  return [next, ...seen].some((one) => JSON.stringify(one) === JSON.stringify(kept));
}

/** Holds the plan until the transaction ends, so that two windows are heard one after the other. */
async function holdPlan(tx: Database, userId: string): Promise<Plan> {
  await tx.query("select user_id from plans where user_id = $1 for update", [userId]);
  return readPlan(tx, userId);
}

const cleanWishes = (input: unknown) => paragraph(input, LIMITS.wishes);

export async function saveWishes(
  db: Database,
  userId: string,
  input: unknown,
  known: unknown,
): Promise<Kept<string>> {
  const next = cleanWishes(input);
  return db.transaction(async (tx) => {
    const { wishes, updatedAt } = await holdPlan(tx, userId);
    if (!mayReplace(wishes, next, known, cleanWishes)) return { saved: false, kept: wishes, at: updatedAt };
    const [row] = await tx.query(
      "update plans set wishes = $2, updated_at = now() where user_id = $1 returning updated_at",
      [userId, next],
    );
    return { saved: true, kept: next, at: iso(row.updated_at) };
  });
}

/* ───────────── The legacy draft ───────────── */

export function cleanLegacy(input: unknown): LegacyDraft {
  const value = isRecord(input) ? input : {};
  const share = typeof value.reserveShare === "number" ? value.reserveShare : 0;
  const seen = new Set<string>();
  const heirs: Heir[] = [];
  for (const item of Array.isArray(value.heirs) ? value.heirs.slice(0, LIMITS.heirs) : []) {
    if (!isRecord(item)) continue;
    const id = line(item.id, 40);
    const name = line(item.name, LIMITS.name);
    const portion = typeof item.share === "number" ? Math.round(item.share) : 0;
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    heirs.push({
      id,
      name,
      relationship: line(item.relationship, LIMITS.relationship),
      share: Math.min(100, Math.max(0, portion)),
    });
  }
  return {
    reserveShare: Math.min(100, Math.max(0, Math.round(share / 5) * 5)),
    heirs,
    fallback: line(value.fallback, 200),
    holdsBitcoin: value.holdsBitcoin === true,
    notes: paragraph(value.notes, LIMITS.note),
  };
}

export async function saveLegacy(
  db: Database,
  userId: string,
  input: unknown,
  known: unknown,
): Promise<Kept<LegacyDraft>> {
  const next = cleanLegacy(input);
  const total = next.heirs.reduce((sum, heir) => sum + heir.share, 0);
  if (next.heirs.length > 0 && total > 100) {
    throw new InputError("The shares add up to more than 100%.", "heirs");
  }
  return db.transaction(async (tx) => {
    const { legacy, updatedAt } = await holdPlan(tx, userId);
    if (!mayReplace(legacy, next, known, cleanLegacy)) return { saved: false, kept: legacy, at: updatedAt };
    const [row] = await tx.query(
      "update plans set legacy = $2::jsonb, updated_at = now() where user_id = $1 returning updated_at",
      [userId, JSON.stringify(next)],
    );
    return { saved: true, kept: next, at: iso(row.updated_at) };
  });
}

/* ───────────── Trusted people ───────────── */

function toPerson(row: Row): Person {
  return {
    id: String(row.id),
    name: String(row.name),
    role: oneOf(row.role, PERSON_ROLES) ?? "family",
    relationship: String(row.relationship),
    email: String(row.email),
    phone: String(row.phone),
    knows: Boolean(row.knows),
    first: Boolean(row.is_first),
    updatedAt: iso(row.updated_at),
  };
}

export async function listPeople(db: Database, userId: string): Promise<Person[]> {
  const rows = await db.query(
    "select * from people where user_id = $1 order by is_first desc, created_at",
    [userId],
  );
  return rows.map(toPerson);
}

/** One person is called first. Whoever was until now makes room. */
async function makeRoomFor(tx: Database, userId: string, id: string): Promise<void> {
  await tx.query("update people set is_first = false where user_id = $1 and id <> $2 and is_first", [
    userId,
    id,
  ]);
}

/**
 * The names a page may know someone by, if it says so: the one it shows, and any it has sent since without
 * hearing back. The page can be older than the list, and in onboarding somebody else can have been written
 * over them. What is done there is not about whoever that is.
 */
const asKnown = (names: unknown) =>
  Array.isArray(names) && names.length > 0 ? names.map((name) => line(name, LIMITS.name)) : null;

/** Says one thing about someone. The rest stays as it is saved, whatever an older page still shows. */
export async function markPerson(
  db: Database,
  userId: string,
  id: string,
  mark: "knows" | "first",
  names?: unknown,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    await oneAtATime(tx, userId);
    const rows = await tx.query(
      `update people set knows = knows or $3, is_first = is_first or $4, updated_at = now()
       where user_id = $1 and id = $2 and ($5::text[] is null or name = any($5)) returning id`,
      [userId, id, mark === "knows", mark === "first", asKnown(names)],
    );
    if (rows.length === 1 && mark === "first") await makeRoomFor(tx, userId, id);
    return rows.length === 1;
  });
}

/** What was said about someone, as it will be kept. What was left out is null. */
function toSaid(input: unknown) {
  const value = isRecord(input) ? input : {};
  const words = (key: "name" | "relationship" | "email" | "phone") =>
    value[key] === undefined ? null : line(value[key], LIMITS[key]);
  const mark = (key: "knows" | "first") => (value[key] === undefined ? null : value[key] === true);
  const [name, email, phone] = [words("name"), words("email"), words("phone")];
  if (name !== null && name.length < 2) throw new InputError("Please enter their name.", "name");
  if (phone && !isPhone(phone)) {
    throw new InputError("That phone number does not look complete.", "phone");
  }
  if (email && !isEmail(email)) {
    throw new InputError("That email address does not look complete.", "email");
  }
  const [role, first] = [oneOf(value.role, PERSON_ROLES), mark("first")];
  return { name, first, fields: [name, role, words("relationship"), email, phone, mark("knows"), first] };
}

/**
 * Changes what `input` says about someone, and nothing else: what it leaves out stays as it is saved,
 * whatever an older page still shows. Without an `id` they are added, and called first if nobody is yet
 * and `input` does not say. False when there is no such person, unless `anew` says whom to add under that
 * id then. So the same save can be sent twice, and there is still one of them.
 */
export async function savePerson(
  db: Database,
  userId: string,
  input: unknown,
  id: string | null = null,
  anew: unknown = null,
  names?: unknown,
): Promise<boolean> {
  const said = toSaid(input);

  return db.transaction(async (tx) => {
    await oneAtATime(tx, userId);
    if (id) {
      const rows = await tx.query(
        `update people set name = coalesce($3, name), role = coalesce($4, role),
           relationship = coalesce($5, relationship), email = coalesce($6, email),
           phone = coalesce($7, phone), knows = coalesce($8, knows),
           is_first = coalesce($9, is_first), updated_at = now()
         where user_id = $1 and id = $2 and ($10::text[] is null or name = any($10) or name = $3)
         returning id`,
        [userId, id, ...said.fields, asKnown(names)],
      );
      if (rows.length === 1 && said.first) await makeRoomFor(tx, userId, id);
      if (rows.length === 1 || !isRecord(anew)) return rows.length === 1;
    }
    const { name, first, fields } = id ? toSaid(anew) : said;
    if (name === null) throw new InputError("Please enter their name.", "name");
    const [{ count }] = await tx.query<{ count: number }>(
      "select count(*)::int as count from people where user_id = $1",
      [userId],
    );
    if (count >= LIMITS.people) throw new InputError("Your list is full. Remove someone first.");
    const [added] = await tx.query<{ id: string }>(
      `insert into people (user_id, id, name, role, relationship, email, phone, knows, is_first)
       values ($1, coalesce($2::uuid, gen_random_uuid()), $3, coalesce($4, 'family'), coalesce($5, ''),
         coalesce($6, ''), coalesce($7, ''), coalesce($8, false),
         coalesce($9, not exists (select from people where user_id = $1 and is_first)))
       on conflict (id) do nothing returning id`,
      [userId, id, ...fields],
    );
    // Nobody is there under this id, and yet it is taken: by someone on another member's list.
    if (!added) return false;
    if (first) await makeRoomFor(tx, userId, added.id);
    return true;
  });
}

export async function removePerson(
  db: Database,
  userId: string,
  id: string,
  names?: unknown,
): Promise<boolean> {
  const rows = await db.query(
    `delete from people where user_id = $1 and id = $2 and ($3::text[] is null or name = any($3))
     returning id`,
    [userId, id, asKnown(names)],
  );
  return rows.length === 1;
}

/* ───────────── Letters: read and written only by their author ───────────── */

function countWords(body: string): number {
  return body.trim() === "" ? 0 : body.trim().split(/\s+/).length;
}

function toSummary(row: Row): LetterSummary {
  return {
    id: String(row.id),
    to: oneOf(row.addressed, LETTER_TO) ?? "family",
    toName: String(row.to_name),
    title: String(row.title),
    words: Number(row.words),
    sealedAt: isoOrNull(row.sealed_at),
    updatedAt: iso(row.updated_at),
  };
}

function toLetter(row: Row): Letter {
  return { ...toSummary(row), body: String(row.body) };
}

/** The list leaves the letters themselves where they are: together they can be megabytes. */
export async function listLetters(db: Database, userId: string): Promise<LetterSummary[]> {
  const rows = await db.query(
    `select id, addressed, to_name, title, words, sealed_at, updated_at
     from letters where user_id = $1 order by updated_at desc`,
    [userId],
  );
  return rows.map(toSummary);
}

/** The first `length` characters of each open letter, by its id. A sealed one shows nothing of itself. */
export async function readOpenings(
  db: Database,
  userId: string,
  length: number,
): Promise<Map<string, string>> {
  const rows = await db.query<{ id: string; opening: string }>(
    "select id, left(body, $2) as opening from letters where user_id = $1 and sealed_at is null",
    [userId, length],
  );
  return new Map(rows.map(({ id, opening }) => [id, opening]));
}

export async function readLetter(db: Database, userId: string, id: string): Promise<Letter | null> {
  const [row] = await db.query("select * from letters where user_id = $1 and id = $2", [userId, id]);
  return row ? toLetter(row) : null;
}

/** Starts a letter, or finds the one just started. Returns its id, and when it was saved, which is its version. */
export async function startLetter(
  db: Database,
  userId: string,
  input: unknown,
): Promise<{ id: string; savedAt: string }> {
  const value = isRecord(input) ? input : {};
  const body = paragraph(value.body, LIMITS.letterBody);
  const page = [
    oneOf(value.to, LETTER_TO) ?? "family",
    line(value.toName, LIMITS.name),
    line(value.title, LIMITS.letterTitle),
    body,
  ];
  return db.transaction(async (tx) => {
    await oneAtATime(tx, userId);
    const [begun] = await tx.query(
      `select id, updated_at from letters
       where user_id = $1 and (addressed, to_name, title, body) = ($2, $3, $4, $5) and sealed_at is null
         and updated_at = created_at and created_at > now() - $6::interval
       order by created_at desc limit 1`,
      [userId, ...page, REPEATED],
    );
    if (begun) return { id: String(begun.id), savedAt: iso(begun.updated_at) };
    const [{ count }] = await tx.query<{ count: number }>(
      "select count(*)::int as count from letters where user_id = $1",
      [userId],
    );
    if (count >= LIMITS.letters) {
      throw new InputError("You have reached the limit of letters here. Remove one to write another.");
    }
    const [row] = await tx.query(
      `insert into letters (user_id, addressed, to_name, title, body, words)
       values ($1, $2, $3, $4, $5, $6) returning id, updated_at`,
      [userId, ...page, countWords(body)],
    );
    return { id: String(row.id), savedAt: iso(row.updated_at) };
  });
}

/**
 * Saves a letter that is still open. A sealed letter has to be reopened first.
 * Nothing goes over words from another window, but what says the same already
 * is saved: the request may have come twice.
 */
export async function saveLetter(
  db: Database,
  userId: string,
  id: string,
  input: unknown,
  since?: unknown,
): Promise<string | null> {
  const value = isRecord(input) ? input : {};
  const version = typeof since === "string" && !Number.isNaN(Date.parse(since)) ? new Date(since) : null;
  // The body keeps its trailing space while someone is typing, so only control characters go.
  const body =
    typeof value.body === "string"
      ? cut(
          value.body
            .replace(/\r\n?/g, "\n")
            .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ""),
          LIMITS.letterBody,
        )
      : "";
  const [row] = await db.query(
    `update letters set addressed = $3, to_name = $4, title = $5, body = $6, words = $7,
       updated_at = now()
     where user_id = $1 and id = $2 and sealed_at is null
       and ($8::timestamptz is null or date_trunc('milliseconds', updated_at) = $8
         or (addressed, to_name, title, body) = ($3, $4, $5, $6))
     returning updated_at`,
    [
      userId,
      id,
      oneOf(value.to, LETTER_TO) ?? "family",
      line(value.toName, LIMITS.name),
      line(value.title, LIMITS.letterTitle),
      body,
      countWords(body),
      version?.toISOString() ?? null,
    ],
  );
  return row ? iso(row.updated_at) : null;
}

export async function setLetterSealed(
  db: Database,
  userId: string,
  id: string,
  sealed: boolean,
): Promise<boolean> {
  const rows = await db.query(
    `update letters set sealed_at = case when $3 then coalesce(sealed_at, now()) end
     where user_id = $1 and id = $2 returning id`,
    [userId, id, sealed],
  );
  return rows.length === 1;
}

export async function removeLetter(db: Database, userId: string, id: string): Promise<boolean> {
  const rows = await db.query("delete from letters where user_id = $1 and id = $2 returning id", [
    userId,
    id,
  ]);
  return rows.length === 1;
}

/* ───────────── What Cryspar's team keeps up to date for the member ───────────── */

export async function listMilestones(db: Database, userId: string): Promise<Milestone[]> {
  const rows = await db.query("select * from milestones where user_id = $1", [userId]);
  const saved = new Map(rows.map((row) => [String(row.key), row]));
  return MILESTONES.map(({ id, label }) => {
    const row = saved.get(id);
    return {
      id,
      label,
      state: (row?.state as MilestoneState | undefined) ?? "todo",
      note: String(row?.note ?? ""),
      updatedAt: row ? iso(row.updated_at) : null,
    };
  });
}

export async function listDocuments(db: Database, userId: string): Promise<MemberDocument[]> {
  const rows = await db.query(
    "select * from documents where user_id = $1 order by (state = 'review') desc, name",
    [userId],
  );
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    heldBy: String(row.held_by),
    state: oneOf(row.state, DOCUMENT_STATES) ?? "draft",
    note: String(row.note),
    updatedAt: iso(row.updated_at),
  }));
}

/* ───────────── Messages ───────────── */

export function toMessage(row: Row): Message {
  return {
    id: String(row.id),
    from: row.sender as Message["from"],
    author: String(row.author),
    body: String(row.body),
    sentAt: iso(row.sent_at),
    readAt: isoOrNull(row.read_at),
  };
}

export async function listMessages(db: Database, userId: string): Promise<Message[]> {
  const rows = await db.query(
    `select * from (
       select * from messages where user_id = $1 order by sent_at desc, id desc limit 300
     ) latest order by sent_at, id`,
    [userId],
  );
  return rows.map(toMessage);
}

/**
 * Adds a message to what was said between a member and the team. Returns
 * whether it is the first one waiting for the other side, so that they are told
 * once and not for every line. The same words twice in a row are one message.
 */
export async function addMessage(
  db: Database,
  userId: string,
  { from, author = "", body: input }: { from: Message["from"]; author?: string; body: unknown },
): Promise<{ first: boolean; isNew: boolean }> {
  const body = paragraph(input, LIMITS.message);
  if (!body) throw new InputError("Write something first.", "body");
  return db.transaction(async (tx) => {
    await oneAtATime(tx, userId);
    const repeated = await tx.query(
      `select 1 from (
         select * from messages where user_id = $1 order by sent_at desc, id desc limit 1
       ) last where (sender, author, body) = ($2, $3, $4) and sent_at > now() - $5::interval`,
      [userId, from, author, body, REPEATED],
    );
    if (repeated.length > 0) return { first: false, isNew: false };
    const [row] = await tx.query<{ first: boolean }>(
      `insert into messages (user_id, sender, author, body) values ($1, $2, $3, $4)
       returning not exists (
         select 1 from messages m where m.user_id = $1 and m.sender = $2 and m.read_at is null
       ) as first`,
      [userId, from, author, body],
    );
    return { first: row.first, isNew: true };
  });
}

/** Keeps a message for the team. Returns whether it is the first one waiting for them. */
export async function sendMessage(db: Database, userId: string, body: unknown): Promise<boolean> {
  return (await addMessage(db, userId, { from: "member", body })).first;
}

/**
 * Marks what the other side wrote as read, up to the last message the reader
 * had on screen. One that arrived in the meantime still counts as new.
 */
export async function markThreadRead(
  db: Database,
  userId: string,
  reader: "member" | "team",
  upTo: string,
): Promise<number> {
  const rows = await db.query(
    `update messages set read_at = now()
     where user_id = $1 and sender = $2 and read_at is null
       and (sent_at, id) <= (select sent_at, id from messages where id = $3 and user_id = $1)
     returning id`,
    [userId, reader === "member" ? "team" : "member", upTo],
  );
  return rows.length;
}

/* ───────────── What waits for them ───────────── */

/** What the team has sent and they have not seen to yet: the numbers beside the sections. */
export type Waiting = { unread: number; documentsToReview: number };

export async function readWaiting(db: Database, userId: string): Promise<Waiting> {
  const [counts] = await db.query<Waiting>(
    `select
       (select count(*)::int from messages
        where user_id = $1 and sender = 'team' and read_at is null) as unread,
       (select count(*)::int from documents
        where user_id = $1 and state = 'review') as "documentsToReview"`,
    [userId],
  );
  return counts;
}

/* ───────────── The overview ───────────── */

export type Overview = Waiting & {
  plan: Plan;
  own: OwnStep[];
  together: Milestone[];
  /** The latest consultation request, if there is one that is not closed. */
  consultation: { state: string; createdAt: string; email: string } | null;
};

export async function readOverview(db: Database, userId: string): Promise<Overview> {
  const [plan, together, waiting, [own], [consultation]] = await Promise.all([
    readPlan(db, userId),
    listMilestones(db, userId),
    readWaiting(db, userId),
    db.query(
      `select
         (select stage from users where id = $1) as stage,
         (select onboarded_at is not null from users where id = $1) as onboarded,
         (select count(*)::int from people where user_id = $1) as people,
         (select count(*)::int from letters where user_id = $1 and words > 0) as letters,
         (select count(*)::int from passkeys where user_id = $1) as passkeys,
         (select count(*)::int from recovery_codes where user_id = $1 and saved_at is not null) as recovery`,
      [userId],
    ),
    db.query(
      `select state, created_at, email from consultations
       where user_id = $1 and state <> 'closed' order by created_at desc limit 1`,
      [userId],
    ),
  ]);
  // The team can arrange a consultation nobody asked for here, and note only how far it has come.
  const talked =
    Boolean(consultation) ||
    own.stage !== "exploring" ||
    together.some(({ id, state }) => id === "consultation" && state !== "todo");
  return {
    plan,
    together,
    ...waiting,
    consultation: consultation
      ? {
          state: String(consultation.state),
          createdAt: iso(consultation.created_at),
          email: String(consultation.email),
        }
      : null,
    own: [
      { id: "plan", label: "Begin your plan", done: Boolean(own.onboarded), href: "/welcome" },
      { id: "recovery", label: "Save your recovery code", done: Number(own.recovery) > 0, href: "/portal/account#recovery" },
      { id: "person", label: "Name someone you trust", done: Number(own.people) > 0, href: "/portal/people" },
      { id: "letter", label: "Write a first letter", done: Number(own.letters) > 0, href: "/portal/letters" },
      { id: "legacy", label: "Sketch your legacy plan", done: !isEmpty(plan.legacy), href: "/portal/legacy" },
      { id: "second-passkey", label: "Add a second passkey", done: Number(own.passkeys) > 1, href: "/portal/account#passkeys" },
      { id: "consultation", label: "Request a private consultation", done: talked, href: "/portal/messages#consultation" },
    ],
  };
}

/** What onboarding shows. The letter comes without its words, see readLetter. */
export async function readBeginning(db: Database, userId: string): Promise<Beginning> {
  const [{ plan, own }, people, letters] = await Promise.all([
    readOverview(db, userId),
    listPeople(db, userId),
    listLetters(db, userId),
  ]);
  return {
    answers: plan.answers,
    person: people.find(({ first }) => first) ?? null,
    letter: letters.find(({ sealedAt }) => sealedAt === null) ?? null,
    codeKept: own.some(({ id, done }) => id === "recovery" && done),
  };
}

/* ───────────── Taking it all away ───────────── */

/** Everything kept about a member, for them to download. Letters included: it is their own copy. */
export async function exportAccount(db: Database, userId: string): Promise<Record<string, unknown>> {
  const [[user], plan, people, letters, messages, milestones, documents, consultations, voices] =
    await Promise.all([
      db.query("select name, email, reference, stage, created_at from users where id = $1", [userId]),
      readPlan(db, userId),
      listPeople(db, userId),
      db.query("select * from letters where user_id = $1 order by created_at", [userId]),
      db.query("select * from messages where user_id = $1 order by sent_at", [userId]),
      listMilestones(db, userId),
      listDocuments(db, userId),
      db.query(
        `select name, email, phone, country, interest, message, state, created_at
         from consultations where user_id = $1 order by created_at`,
        [userId],
      ),
      db.query(
        `select quote, display_name, connection, state, consent, consented_at, published_at
         from voices where user_id = $1 order by consented_at`,
        [userId],
      ),
    ]);
  return {
    account: user,
    plan: { answers: plan.answers, wishes: plan.wishes, legacy: plan.legacy },
    people,
    letters: letters.map(toLetter),
    messages: messages.map(toMessage),
    inPlace: milestones,
    documents,
    consultations,
    voices,
  };
}

/** Closes an account and deletes everything in it. An owner must hand over first. */
export async function deleteAccount(db: Database, userId: string): Promise<"deleted" | "last-owner"> {
  return db.transaction(async (tx) => {
    const owners = await tx.query<{ id: string }>(
      "select id from users where role = 'owner' for update",
    );
    if (owners.length === 1 && owners[0].id === userId) return "last-owner";
    // The team's log keeps that something was done and by whom, not for whom or what it said.
    await tx.query(
      `update audit set member_reference = '', detail = ''
       where member_reference = (select reference from users where id = $1)`,
      [userId],
    );
    await tx.query("delete from users where id = $1", [userId]);
    return "deleted";
  });
}
