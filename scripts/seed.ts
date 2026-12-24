/**
 * Fills the embedded development database with sample accounts, so the
 * member portal and the admin portal can be seen with something in them.
 *
 *   npm run seed
 *
 * Everyone here is invented. It refuses to run against a real database, and
 * the dev server must be stopped first: the embedded database belongs to one
 * process at a time. It prints a recovery code for each account; open
 * /recover, type one, and add your own passkey to step into that account.
 *
 * Pass a folder (npm run seed -- /tmp/cookies) to also write a session cookie
 * for each account there, for tools that take screenshots.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createConnection } from "node:net";
import path from "node:path";
import { EMPTY_LEGACY } from "@/lib/account/model";
import * as admin from "@/server/core/admin";
import { cleanConsultation, storeConsultation } from "@/server/core/consultations";
import { type Database, migrate } from "@/server/core/database";
import { embedded } from "@/server/core/embedded";
import * as member from "@/server/core/member";
import { newReference, newToken } from "@/server/core/secrets";
import { markRecoverySaved, newRecovery, openSession } from "@/server/core/sessions";
import { submitVoice } from "@/server/core/voices";

if (process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.VERCEL) {
  throw new Error("This fills the embedded development database only. Unset DATABASE_URL first.");
}

/** True when something is listening on the port the dev server uses. */
function serverRunning(port = 3000): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ port, host: "localhost" });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}
if (await serverRunning()) throw new Error("Stop the dev server first, then run this again.");

type Account = { id: string; name: string; reference: string };

async function account(
  db: Database,
  key: string,
  fields: { name: string; role?: string; stage?: string; days: number; step?: number; done?: boolean },
): Promise<Account> {
  const [row] = await db.query<Account>(
    `insert into users (handle, reference, name, email, role, stage, onboarding_step, onboarded_at, created_at, last_seen_at)
     values ($1, $2, $3, $4, $5, $6, $7, case when $8 then now() - make_interval(days => $9) end,
             now() - make_interval(days => $9), now() - make_interval(hours => $9))
     returning id, name, reference`,
    [
      newToken(),
      newReference(),
      fields.name,
      `${key}@example.com`,
      fields.role ?? "member",
      fields.stage ?? "exploring",
      fields.step ?? 0,
      fields.done ?? true,
      fields.days,
    ],
  );
  await db.query("insert into plans (user_id) values ($1)", [row.id]);
  await db.query(
    `insert into passkeys (user_id, credential_id, public_key, counter, transports, synced, label, created_at)
     values ($1, $2, '', 0, '["internal"]', true, 'Apple Passwords', now() - make_interval(days => $3))`,
    [row.id, newToken(), fields.days],
  );
  return row;
}

const folder = process.env.CRYSPAR_DATA_DIR ?? path.join(process.cwd(), ".data", "postgres");
const db = await embedded(folder);
await migrate(db);
await db.query("delete from users where email like '%@example.com'");
await db.query("delete from consultations where email like '%@example.com'");
await db.query("delete from audit");

const olive = await account(db, "olive", { name: "Olive Reyes", role: "owner", days: 90 });
const alex = await account(db, "alex", { name: "Alex Morgan", stage: "member", days: 61 });
const priya = await account(db, "priya", { name: "Priya Nair", stage: "consultation", days: 9 });
const mei = await account(db, "mei", { name: "Mei Tanaka", stage: "agreement", days: 24 });
const tomas = await account(db, "tomas", { name: "Tomas Lind", days: 3 });
const sam = await account(db, "sam", { name: "Sam Okafor", days: 0, done: false });

/* Alex: a member with a full plan. */
await member.saveAnswers(db, alex.id, {
  callName: "Alex",
  country: "Portugal",
  forWhom: "me",
  travel: "often",
  reasons: ["time", "people", "curiosity"],
  ownWords:
    "My grandfather never saw the ocean he talked about. I would like the people after me to know I tried to keep the door open.",
  interest: "meridian",
  pace: "talk",
});
await member.saveWishes(
  db,
  alex.id,
  "Please call Jordan before anyone else.\n\nPlay the record on the shelf by the window if there is time. Keep the garden for as long as it is wanted.",
  [""],
);
await member.saveLegacy(
  db,
  alex.id,
  {
    reserveShare: 35,
    heirs: [
      { id: "jordan", name: "Jordan Morgan", relationship: "Spouse", share: 60 },
      { id: "riley", name: "Riley Morgan", relationship: "Daughter", share: 40 },
    ],
    fallback: "The children’s library in Porto",
    holdsBitcoin: true,
    notes: "Ask about the reserve if Riley moves abroad.",
  },
  [EMPTY_LEGACY],
);
for (const person of [
  { name: "Jordan Morgan", role: "family", relationship: "Spouse", email: "jordan@example.com", phone: "+351 555 0142", knows: true, first: true },
  { name: "Riley Morgan", role: "family", relationship: "Daughter", email: "riley@example.com", knows: true },
  { name: "Ines Carvalho", role: "counsel", relationship: "Estate lawyer", email: "ines@example.com", knows: true },
  { name: "Paul Adeyemi", role: "friend", relationship: "Oldest friend", phone: "+351 555 0178" },
]) {
  await member.savePerson(db, alex.id, person);
}
const { id: first } = await member.startLetter(db, alex.id, {
  to: "family",
  toName: "Riley",
  title: "For your first house",
  body: "Dear Riley,\n\nIf you are reading this in a room of your own, look for the window that gets the morning light and put your table there. Everything I know about being happy started at a table like that.\n\nI kept the recipe cards. They are in the blue tin.",
});
await member.setLetterSealed(db, alex.id, first, true);
await member.startLetter(db, alex.id, {
  to: "whoever",
  toName: "",
  title: "Who I was",
  body: "If you are reading this one day, here is who I was. I repaired boats. I was better at listening than at talking.",
});
await member.startLetter(db, alex.id, { to: "myself", title: "A reminder", body: "Learn to sail properly this time." });
for (const [id, state, note] of [
  ["consultation", "done", "Held in Lisbon"],
  ["review", "done", ""],
  ["agreement", "done", "Signed with your lawyer present"],
  ["funding", "done", ""],
  ["standby", "underway", "Your travel dates are the last piece"],
  ["medical-alert", "done", ""],
  ["directives", "underway", ""],
] as const) {
  await admin.setMilestone(db, olive, alex.id, { id, state, note });
}
for (const [name, heldBy, state, note] of [
  ["Membership agreement", "Cryspar", "signed", ""],
  ["Advance healthcare directive", "Your lawyer", "signed", ""],
  ["Will", "Your lawyer", "filed", ""],
  ["Standby plan", "Cryspar", "review", "Please check the travel dates on page two"],
] as const) {
  await admin.saveDocument(db, olive, alex.id, { name, heldBy, state, note });
}
await member.sendMessage(db, alex.id, "I will be in Lagos for most of March. Does the standby plan need to change?");
await admin.replyToMember(
  db,
  olive,
  alex.id,
  "Thank you for telling us early. Send the dates when you have them and we will write them into the plan.",
);
const newest = (await member.listMessages(db, alex.id)).at(-1);
if (newest) await member.markThreadRead(db, alex.id, "team", newest.id);
await submitVoice(db, alex.id, {
  quote: "What I wanted was for my family not to have to guess. Writing it down was easier than I expected.",
  displayName: "Alex M.",
  connection: "Member; I receive nothing for saying so",
  consent: true,
});

/* Priya: talking with the team, waiting for an answer. */
await member.saveAnswers(db, priya.id, {
  callName: "Priya",
  country: "Singapore",
  forWhom: "family",
  travel: "between",
  reasons: ["people", "science"],
  interest: "continuum",
  pace: "talk",
});
await member.savePerson(db, priya.id, { name: "Arjun Nair", role: "family", relationship: "Brother", first: true });
await member.sendMessage(db, priya.id, "Can my parents join the first conversation from another country?");

/* Mei and Tomas: on the way. */
await member.saveAnswers(db, mei.id, { callName: "Mei", country: "Japan", forWhom: "me", travel: "home", reasons: ["curiosity"], interest: "horizon", pace: "family" });
await admin.setMilestone(db, olive, mei.id, { id: "consultation", state: "done", note: "" });
await member.saveAnswers(db, tomas.id, { callName: "Tomas", country: "Sweden", forWhom: "us", reasons: ["time"], interest: "undecided", pace: "read" });

for (const [who, request, state] of [
  [priya, { country: "Singapore", interest: "continuum", message: "We would like to understand what a household arrangement covers." }, "scheduled"],
  [tomas, { country: "Sweden", interest: "", message: "My partner has questions about the first hours." }, "new"],
  [null, { name: "Hanna Weiss", email: "hanna@example.com", phone: "+49 555 0110", country: "Germany", interest: "meridian", message: "I read the page for families with my sister. Could we both be on the call?" }, "new"],
  [null, { name: "Daniel Brook", email: "daniel@example.com", country: "Canada", interest: "horizon", message: "" }, "contacted"],
] as const) {
  const details = { name: who?.name, email: who ? `${who.name.split(" ")[0].toLowerCase()}@example.com` : "", ...request, consent: true };
  await storeConsultation(db, cleanConsultation(details), who?.id ?? null);
  const [row] = await admin.listConsultations(db);
  if (state !== "new") {
    const [latest] = await db.query<{ id: string }>("select id from consultations order by created_at desc, id limit 1");
    await admin.saveConsultation(db, olive, latest?.id ?? row.id, { state, note: "" });
  }
  await new Promise((resolve) => setTimeout(resolve, 5));
}

/* Olive signs people out of nothing; she only owns the place. */
for (const person of [olive, alex, priya, mei, tomas]) {
  const code = await newRecovery(db, person.id);
  await markRecoverySaved(db, person.id, code);
  console.log(`${person.name.padEnd(14)} ${code}`);
}
console.log(`${sam.name.padEnd(14)} ${await newRecovery(db, sam.id)}`);

const cookies = process.argv[2];
if (cookies) {
  await mkdir(cookies, { recursive: true });
  for (const [key, person] of Object.entries({ olive, alex, priya, mei, tomas, sam })) {
    const [passkey] = await db.query<{ id: string }>("select id from passkeys where user_id = $1", [person.id]);
    const { token } = await openSession(db, person.id, { kind: "full", passkeyId: passkey.id, agent: "Safari on Mac" });
    await writeFile(path.join(cookies, `${key}.cookie`), `cryspar_session=${token}`, { mode: 0o600 });
  }
}
process.exit(0);
