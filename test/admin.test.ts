import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { before, test } from "node:test";
import { tell } from "@/components/admin/words";
import * as admin from "@/server/core/admin";
import { cleanConsultation, storeConsultation } from "@/server/core/consultations";
import type { Database } from "@/server/core/database";
import * as member from "@/server/core/member";
import { openSession, readSession } from "@/server/core/sessions";
import { freshDatabase, person } from "./support/setup";

let db: Database;
let owner: admin.Actor;
before(async () => {
  db = await freshDatabase();
  owner = await person(db, { name: "Olive Owner" });
});

/** The last message in someone's conversation, as the screen would name it. */
async function newest(memberId: string): Promise<string> {
  const last = (await member.listMessages(db, memberId)).at(-1);
  assert.ok(last);
  return last.id;
}

test("the first owner is made once, even when two people try together", async () => {
  const other = await person(db);
  assert.equal(await admin.hasOwner(db), false);
  const results = await Promise.all([admin.claimOwnership(db, owner), admin.claimOwnership(db, other)]);
  assert.deepEqual(results.filter(Boolean).length, 1);
  assert.equal(await admin.claimOwnership(db, other), false);
  const { team } = await admin.listTeam(db);
  assert.equal(team.length, 1);
  if (team[0].id !== owner.id) owner = other;
});

test("an invitation works once, for a short while, and not after it is revoked", async () => {
  const [first, second] = [await person(db, { name: "Ann Admin" }), await person(db)];
  const token = await admin.createInvite(db, owner, { label: "Ann", role: "admin" });
  assert.ok(!JSON.stringify(await db.query("select * from invites")).includes(token));
  assert.deepEqual(await admin.readInvite(db, token), { role: "admin" });
  assert.equal(await admin.acceptInvite(db, first, token), "admin");
  assert.equal(await admin.acceptInvite(db, second, token), null, "used");
  assert.equal(await admin.readInvite(db, token), null);

  const late = await admin.createInvite(db, owner, { label: "Late", role: "admin" });
  await db.query("update invites set expires_at = now() - interval '1 second' where used_at is null");
  assert.equal(await admin.acceptInvite(db, second, late), null, "expired");

  const revoked = await admin.createInvite(db, owner, { label: "Revoked", role: "owner" });
  const { invites } = await admin.listTeam(db);
  assert.ok(await admin.revokeInvite(db, owner, invites[0].id));
  assert.equal(await admin.acceptInvite(db, second, revoked), null, "revoked");
  assert.equal(await admin.acceptInvite(db, second, "guess"), null);
});

test("an invitation dies with its maker's place on the team", async () => {
  const [oscar, friend] = [await person(db, { name: "Oscar", role: "owner" }), await person(db)];
  const token = await admin.createInvite(db, oscar, { label: "A friend", role: "owner" });
  assert.deepEqual(await admin.readInvite(db, token), { role: "owner" });
  await admin.setRole(db, owner, oscar.id, "member");
  assert.equal(await admin.readInvite(db, token), null);
  assert.equal(await admin.acceptInvite(db, friend, token), null);
  assert.ok((await admin.listTeam(db)).invites.every((invite) => invite.label !== "A friend"));

  await admin.setRole(db, owner, oscar.id, "owner");
  const last = await admin.createInvite(db, oscar, { label: "A friend", role: "owner" });
  assert.equal(await member.deleteAccount(db, oscar.id), "deleted");
  assert.equal(await admin.acceptInvite(db, friend, last), null, "nor after the account is closed");
});

test("an owner who opens an admin invitation stays an owner", async () => {
  const token = await admin.createInvite(db, owner, { label: "Self", role: "admin" });
  await admin.acceptInvite(db, owner, token);
  const { team } = await admin.listTeam(db);
  assert.equal(team.find((entry) => entry.id === owner.id)?.role, "owner");
});

test("there is always an owner, and leaving the team ends the person's sessions", async () => {
  assert.equal(await admin.setRole(db, owner, owner.id, "member"), "last-owner");
  assert.equal(await member.deleteAccount(db, owner.id), "last-owner");

  const ann = await person(db, { name: "Ann Leaves", role: "admin" });
  const { token } = await openSession(db, ann.id, { kind: "full", passkeyId: null, agent: "" });
  assert.equal(await admin.setRole(db, owner, ann.id, "member"), "done");
  assert.equal(await readSession(db, token), null);
});

test("the team sees a member's file but never a word of a letter", async () => {
  const ada = await person(db, { name: "Ada" });
  await member.startLetter(db, ada.id, {
    to: "family",
    toName: "SECRET-ADDRESSEE",
    title: "SECRET-TITLE",
    body: "SECRET-BODY",
  });
  const file = await admin.readMemberFile(db, ada.id);
  assert.equal(file?.letters, 1);
  const seen = JSON.stringify([
    file,
    await admin.listMembers(db),
    await admin.listThreads(db),
    await admin.listActivity(db),
    await admin.readAdminOverview(db),
  ]);
  assert.ok(!seen.includes("SECRET"));
});

test("a step remembers since when it stands where it does", async () => {
  const ada = await person(db);
  const step = async () => (await member.listMilestones(db, ada.id))[0];
  assert.equal((await step()).updatedAt, null);

  await admin.setMilestone(db, owner, ada.id, { id: "consultation", state: "done", note: "In Lisbon" });
  await db.query("update milestones set updated_at = '2026-09-29T11:00:00Z' where user_id = $1", [ada.id]);
  await admin.setMilestone(db, owner, ada.id, { id: "consultation", state: "done", note: "In Porto" });
  const corrected = await step();
  assert.equal(corrected.note, "In Porto");
  assert.equal(corrected.updatedAt, "2026-09-29T11:00:00.000Z", "a corrected note does not move the day");

  await admin.setMilestone(db, owner, ada.id, { id: "consultation", state: "underway", note: "" });
  assert.notEqual((await step()).updatedAt, "2026-09-29T11:00:00.000Z");
});

test("progress, documents and replies reach the member, and each is in the log", async () => {
  const ada = await person(db, { name: "Ada" });
  await member.sendMessage(db, ada.id, "When could we talk?");
  assert.equal((await admin.listThreads(db)).find((row) => row.memberId === ada.id)?.unread, 1);

  await admin.setStage(db, owner, ada.id, "agreement");
  await admin.setMilestone(db, owner, ada.id, { id: "consultation", state: "done", note: "In Lisbon" });
  await admin.saveDocument(db, owner, ada.id, { name: "Agreement", state: "review", heldBy: "Counsel" });
  const sent = await admin.replyToMember(db, owner, ada.id, "Any day next week.");
  assert.equal(sent?.first, true, "the member is told of the first reply");
  const next = await admin.replyToMember(db, owner, ada.id, "Or the week after.");
  assert.equal(next?.first, false, "and not of every line");
  await member.markThreadRead(db, ada.id, "team", await newest(ada.id));

  const overview = await member.readOverview(db, ada.id);
  assert.equal(overview.together[0].state, "done");
  assert.equal(overview.unread, 2);
  assert.equal(overview.documentsToReview, 1);
  assert.deepEqual(await member.readWaiting(db, ada.id), { unread: 2, documentsToReview: 1 });
  assert.ok(
    overview.own.find((step) => step.id === "consultation")?.done,
    "a consultation the team held counts, although nobody asked for it here",
  );
  const [asked, answered] = await member.listMessages(db, ada.id);
  assert.ok(asked.readAt);
  assert.equal(answered.author, owner.name);

  const latest = (await admin.listActivity(db)).slice(0, 5);
  assert.deepEqual(
    latest.map((entry) => entry.action),
    ["member.message", "member.message", "member.document", "member.step", "member.stage"],
  );
  assert.ok(
    latest.every((entry) => entry.actor === owner.name && entry.actorReference === owner.reference),
    "each entry says who did it, by a reference they cannot change",
  );
  await member.saveProfile(db, owner.id, { name: "Somebody Else", email: "olive@example.com" });
  const [renamed] = await admin.listActivity(db, 1);
  assert.deepEqual([renamed.actor, renamed.actorNow], [owner.name, "Somebody Else"]);
  const hers = await admin.listActivity(db, 200, ada.reference);
  assert.deepEqual(hers.map((entry) => entry.id), latest.map((entry) => entry.id), "one member's own lines");
  assert.deepEqual(await admin.listActivity(db, 200, "CR-NONE-NONE"), []);
  await member.saveProfile(db, owner.id, { name: owner.name, email: "olive@example.com" });

  const [document] = await member.listDocuments(db, ada.id);
  const eve = await person(db);
  assert.equal(await admin.removeDocument(db, owner, eve.id, document.id), false, "wrong member");
  assert.equal(await admin.removeDocument(db, owner, ada.id, document.id), true);
});

test("changes with nonsense in them are refused", async () => {
  const ada = await person(db);
  await assert.rejects(admin.setStage(db, owner, ada.id, "revived"), { field: "stage" });
  await assert.rejects(admin.setMilestone(db, owner, ada.id, { id: "x", state: "done" }), { field: "state" });
  await assert.rejects(admin.saveDocument(db, owner, ada.id, { name: "A", state: "signed" }), { field: "name" });
  await assert.rejects(admin.createInvite(db, owner, { label: "" }), { field: "label" });
});

test("searching finds people by name, address or reference, and takes any characters literally", async () => {
  const odd = await person(db, { name: "Percy 100%_O'Neil" });
  const find = async (search: string) => (await admin.listMembers(db, { search })).map((row) => row.id);
  assert.deepEqual(await find("100%_o'neil"), [odd.id]);
  assert.deepEqual(await find(odd.reference.toLowerCase()), [odd.id]);
  assert.deepEqual(await find("%%%"), []);
  assert.deepEqual(await find("'; drop table users; --"), []);
  // Every word counts, in any order, and nobody has to type an accent.
  const far = await person(db, { name: "Tomás Ångström" });
  assert.deepEqual(await find("angstrom tomas"), [far.id]);
  assert.deepEqual(await find(`ÅNGSTRÖM ${far.reference}`), [far.id]);
  assert.deepEqual(await find("tomas lovelace"), []);
  assert.ok((await admin.listMembers(db, { stage: "agreement" })).every((row) => row.stage === "agreement"));
});

test("whoever has waited longest for an answer comes first, however many ask after them", async () => {
  await db.query("update messages set read_at = now()");
  const [early, late, answered] = [await person(db), await person(db), await person(db)];
  await member.sendMessage(db, answered.id, "Thank you.");
  await member.markThreadRead(db, answered.id, "team", await newest(answered.id));
  assert.equal(await member.sendMessage(db, early.id, "Hello?"), true, "the team is told");
  await db.query("update messages set sent_at = now() - interval '2 hours' where user_id = $1", [early.id]);
  for (let line = 0; line < 5; line += 1) {
    assert.equal(await member.sendMessage(db, late.id, "And another thing"), line === 0, "once");
  }
  // Writing again must not send someone to the back.
  await member.sendMessage(db, early.id, "Are you there?");
  const threads = await admin.listThreads(db);
  const ids = threads.map((row) => row.memberId);
  assert.deepEqual(ids.slice(0, 2), [early.id, late.id]);
  assert.ok(ids.indexOf(answered.id) >= 2);
  // The desk says since when: from their first unanswered line, not their last.
  const [first] = threads;
  assert.ok(first.waitingSince && Date.parse(first.sentAt) - Date.parse(first.waitingSince) > 7_000_000);
  assert.equal(threads.find((row) => row.memberId === answered.id)?.waitingSince, null);
  assert.equal(threads.find((row) => row.memberId === answered.id)?.asks, null);
});

test("the log names whom it is about as they are called today, until their account is closed", async () => {
  const ada = await person(db, { name: "Ada" });
  await admin.setStage(db, owner, ada.id, "agreement");
  await db.query("update users set name = 'Ada King' where id = $1", [ada.id]);
  const latest = async () => (await admin.listActivity(db, 1))[0];
  assert.deepEqual([(await latest()).memberId, (await latest()).memberName], [ada.id, "Ada King"]);
  await member.deleteAccount(db, ada.id);
  assert.deepEqual([(await latest()).memberId, (await latest()).memberName], [null, null]);
});

test("the date of a paper moves when something about it does, and not when nothing did", async () => {
  const ada = await person(db);
  await admin.saveDocument(db, owner, ada.id, { name: "Will", heldBy: "You", state: "signed", note: "One" });
  await db.query("update documents set updated_at = now() - interval '3 days' where user_id = $1", [ada.id]);
  const read = async () => (await member.listDocuments(db, ada.id))[0];
  const { id, updatedAt } = await read();
  await admin.saveDocument(db, owner, ada.id, {}, id);
  await admin.saveDocument(db, owner, ada.id, { name: "Will", note: "One", state: "signed" }, id);
  assert.equal((await read()).updatedAt, updatedAt);
  await admin.saveDocument(db, owner, ada.id, { note: "Two" }, id);
  assert.ok(Date.parse((await read()).updatedAt) - Date.parse(updatedAt) > 200_000_000);
});

test("the log tells a new state from a changed note, and is silent when nothing changed", async () => {
  const ada = await person(db, { name: "Ada" });
  const details = async () =>
    (await admin.listActivity(db, 20, ada.reference)).map((entry) => entry.detail).reverse();
  const step = (input: object) => admin.setMilestone(db, owner, ada.id, { id: "funding", ...input });
  assert.ok(await step({ state: "todo", note: "" }));
  assert.ok(await step({ state: "underway", note: "Trust chosen" }));
  assert.ok(await step({ note: "Trust chosen in Porto" }));
  assert.ok(await step({ state: "underway", note: "Trust chosen in Porto" }));
  assert.ok(await step({ state: "todo" }));
  assert.deepEqual(await details(), ["funding: underway", "funding: noted", "funding: todo"]);

  await admin.saveDocument(db, owner, ada.id, { name: "Agreement", state: "draft" });
  const [paper] = await member.listDocuments(db, ada.id);
  const change = (input: object) => admin.saveDocument(db, owner, ada.id, input, paper.id);
  assert.ok(await change({ note: "Second version" }));
  assert.ok(await change({ note: "Second version" }));
  assert.ok(await change({ state: "review" }));
  assert.ok(await change({ name: "Member agreement" }));
  assert.deepEqual((await details()).slice(3), [
    "Agreement: draft",
    "Agreement: changed",
    "Agreement: review",
    "Member agreement: changed",
  ]);
  const [now] = await member.listDocuments(db, ada.id);
  assert.deepEqual([now.name, now.state, now.note], ["Member agreement", "review", "Second version"]);
});

test("a note a colleague changed meanwhile is not replaced without a word", async () => {
  const ada = await person(db, { name: "Ada" });
  await storeConsultation(db, cleanConsultation({ name: "Ada", email: "ada@example.com", consent: true }), ada.id);
  const request = (await admin.listConsultations(db)).find(({ memberId }) => memberId === ada.id);
  await admin.saveDocument(db, owner, ada.id, { name: "Will", state: "draft" });
  const [paper] = await member.listDocuments(db, ada.id);
  const notes = {
    request: {
      save: (input: object) => admin.saveConsultation(db, owner, request?.id ?? "", input),
      read: async () => (await admin.readConsultation(db, request?.id ?? ""))?.note,
    },
    step: {
      save: (input: object) => admin.setMilestone(db, owner, ada.id, { id: "agreement", ...input }),
      read: async () => (await member.listMilestones(db, ada.id)).find(({ id }) => id === "agreement")?.note,
    },
    document: {
      save: (input: object) => admin.saveDocument(db, owner, ada.id, input, paper.id),
      read: async () => (await member.listDocuments(db, ada.id))[0].note,
    },
  };
  for (const [what, { save, read }] of Object.entries(notes)) {
    // Both open it while it is empty. The first one saves.
    assert.ok(await save({ note: "Called back, wants a Tuesday.", noteFrom: "" }));
    await assert.rejects(save({ note: "Prefers email.", noteFrom: "" }), /wants a Tuesday/, what);
    assert.equal(await read(), "Called back, wants a Tuesday.", what);
    // Nothing stands in the way of who has read it, wrote the same, or changed something else.
    assert.ok(await save({ note: "Prefers email.", noteFrom: "Called back, wants a Tuesday." }));
    assert.ok(await save({ note: "Prefers email.", noteFrom: "" }));
    assert.ok(await save({ noteFrom: "" }));
    assert.equal(await read(), "Prefers email.", what);
    // Told, they save again.
    assert.ok(await save({ note: "Both.", noteFrom: undefined }));
    assert.equal(await read(), "Both.", what);
  }
  assert.ok(await admin.removeConsultation(db, owner, request?.id ?? ""));
  const [gone] = await admin.listActivity(db, 1);
  assert.deepEqual([gone.action, gone.memberReference], ["consultation.removed", ada.reference]);
});

test("consultation requests are kept, those waiting longest first, and moved along", async () => {
  const ada = await person(db, { name: "Ada" });
  const ask = (name: string) =>
    cleanConsultation({ name, email: "visitor@example.com", consent: true, message: "Hello" });
  await storeConsultation(db, ask("Visitor"), null);
  await db.query("update consultations set created_at = created_at - interval '1 minute'");
  await storeConsultation(db, ask("Ada"), ada.id);
  const [longest, first] = await admin.listConsultations(db, { state: "new" });
  assert.equal(longest.name, "Visitor");
  assert.equal(first.name, "Ada");
  assert.equal(first.memberId, ada.id);
  assert.ok(await admin.saveConsultation(db, owner, first.id, { state: "scheduled", note: "Tuesday" }));
  assert.deepEqual(
    (await admin.listConsultations(db)).map((request) => request.state),
    ["new", "scheduled"],
    "what is still new stays on top",
  );
  assert.equal((await admin.readConsultation(db, first.id))?.note, "Tuesday");
  assert.equal((await member.readOverview(db, ada.id)).consultation?.state, "scheduled");

  // The log tells a new state from a new note, and says nothing when nothing changed.
  const latest = async () => (await admin.listActivity(db, 1))[0];
  assert.deepEqual([(await latest()).action, (await latest()).detail], ["consultation.updated", "Marked scheduled"]);
  await admin.saveConsultation(db, owner, first.id, { state: "scheduled", note: "Wednesday" });
  const noted = await latest();
  assert.equal(noted.action, "consultation.noted");
  assert.equal(noted.memberReference, ada.reference, "and whose request it was");
  await admin.saveConsultation(db, owner, first.id, { state: "scheduled", note: "Wednesday" });
  assert.equal((await latest()).id, noted.id);
  await admin.saveConsultation(db, owner, first.id, { state: "scheduled", note: "Tuesday" });
  assert.ok(!JSON.stringify(await member.exportAccount(db, ada.id)).includes("Tuesday"), "team notes stay with the team");
  const overview = await admin.readAdminOverview(db);
  assert.equal(overview.joinedByDay.length, 30);
  assert.equal(overview.joinedByDay.at(-1)?.count, overview.members);
});

test("an address someone corrects reaches the requests that are still open", async () => {
  const ada = await person(db, { name: "Ada Corrects" });
  const from = (email: string) => cleanConsultation({ name: "Ada Corrects", email, consent: true });
  const asked = async () =>
    (await admin.listConsultations(db))
      .filter(({ memberId }) => memberId === ada.id)
      .map(({ state, email }) => `${state} ${email}`)
      .sort();
  await member.saveProfile(db, ada.id, { name: "Ada Corrects", email: "ada@exmaple.com" });
  await storeConsultation(db, from("ada@exmaple.com"), ada.id);
  const [closed] = (await admin.listConsultations(db)).filter(({ memberId }) => memberId === ada.id);
  await admin.saveConsultation(db, owner, closed.id, { state: "closed" });
  await storeConsultation(db, from("ada@work.example.com"), ada.id);
  await db.query("update consultations set created_at = created_at - interval '1 minute' where user_id = $1", [ada.id]);
  await storeConsultation(db, from("ada@exmaple.com"), ada.id);

  await member.saveProfile(db, ada.id, { name: "Ada Corrects", email: "ada@example.com" });
  assert.deepEqual(await asked(), [
    "closed ada@exmaple.com",
    "new ada@example.com",
    "new ada@work.example.com",
  ]);
  assert.equal((await member.readOverview(db, ada.id)).consultation?.email, "ada@example.com");

  // A page that still shows the old address says only what was changed on it: the name.
  assert.equal(await member.saveProfile(db, ada.id, { name: "Ada Corrected" }), "Ada Corrected");
  assert.equal(await member.saveProfile(db, ada.id, { email: "ada@home.example.com" }), "Ada Corrected");
  const [after] = await db.query("select name, email from users where id = $1", [ada.id]);
  assert.deepEqual({ ...after }, { name: "Ada Corrected", email: "ada@home.example.com" });
});

test("deciding that a message needs no answer is written down once", async () => {
  const ada = await person(db);
  await member.sendMessage(db, ada.id, "Thank you, that is all.");
  const last = await newest(ada.id);
  assert.equal(await admin.markAnswered(db, owner, ada.id, last), true);
  assert.equal(await admin.markAnswered(db, owner, ada.id, last), true);
  assert.deepEqual(
    (await admin.listActivity(db, 200, ada.reference)).map((entry) => entry.action),
    ["member.no-answer"],
  );
  assert.equal(await admin.markAnswered(db, owner, "00000000-0000-4000-8000-000000000000", last), false);
});

test("what arrives while someone answers still waits", async () => {
  const [ada, eve] = [await person(db), await person(db)];
  // The embedded database counts in milliseconds, and people write further apart than that.
  const later = () => new Promise((resolve) => setTimeout(resolve, 3));
  await member.sendMessage(db, ada.id, "When could we talk?");
  const seen = await newest(ada.id);
  await later();
  await member.sendMessage(db, ada.id, "And is Tuesday free?");
  await later();
  await admin.replyToMember(db, owner, ada.id, "Any day next week.");
  // Sent twice, it is one reply, and stands in the log once.
  assert.equal((await admin.replyToMember(db, owner, ada.id, "Any day next week."))?.first, false);
  assert.equal((await member.listMessages(db, ada.id)).length, 3);
  assert.deepEqual(
    (await admin.listActivity(db, 200, ada.reference)).map((entry) => entry.action),
    ["member.message"],
  );
  assert.equal(await member.markThreadRead(db, ada.id, "team", seen), 1);
  const waiting = (await admin.listThreads(db)).find((row) => row.memberId === ada.id);
  assert.equal(waiting?.unread, 1);
  // The last word is the team's, and the desk still shows what they are asking.
  assert.deepEqual([waiting?.from, waiting?.asks], ["team", "And is Tuesday free?"]);

  // The same for the member: a second reply that came while they read the first is still new.
  const reply = await newest(ada.id);
  await later();
  await admin.replyToMember(db, owner, ada.id, "Tuesday is free.");
  assert.equal(await member.markThreadRead(db, ada.id, "member", reply), 1);
  assert.equal((await member.readOverview(db, ada.id)).unread, 1);
  // Another member's message marks nothing.
  await member.sendMessage(db, eve.id, "Hello");
  assert.equal(await member.markThreadRead(db, ada.id, "member", await newest(eve.id)), 0);
});

test("a change to one part leaves what a colleague wrote in the others", async () => {
  const ada = await person(db, { name: "Ada Shared" });
  await storeConsultation(db, cleanConsultation({ name: "Ada Shared", email: "s@example.com", consent: true }), null);
  const request = async () => {
    const found = (await admin.listConsultations(db)).find(({ name }) => name === "Ada Shared");
    assert.ok(found);
    return found;
  };
  const { id } = await request();
  await admin.saveConsultation(db, owner, id, { note: "Prefers mornings" });
  await admin.saveConsultation(db, owner, id, { state: "scheduled" });
  assert.deepEqual([(await request()).state, (await request()).note], ["scheduled", "Prefers mornings"]);
  await assert.rejects(admin.saveConsultation(db, owner, id, { state: "nonsense" }), { field: "state" });

  await admin.setMilestone(db, owner, ada.id, { id: "consultation", note: "In Lisbon" });
  await admin.setMilestone(db, owner, ada.id, { id: "consultation", state: "done" });
  const [step] = await member.listMilestones(db, ada.id);
  assert.deepEqual([step.state, step.note], ["done", "In Lisbon"]);
  await admin.setMilestone(db, owner, ada.id, { id: "consultation", note: "" });
  assert.equal((await member.listMilestones(db, ada.id))[0].note, "", "a note can still be taken away");

  await admin.saveDocument(db, owner, ada.id, { name: "Will", state: "draft", heldBy: "Counsel" });
  const paper = async () => (await member.listDocuments(db, ada.id))[0];
  const will = (await paper()).id;
  await admin.saveDocument(db, owner, ada.id, { note: "Two witnesses" }, will);
  await admin.saveDocument(db, owner, ada.id, { state: "signed" }, will);
  const { name, state, heldBy, note } = await paper();
  assert.deepEqual([name, state, heldBy, note], ["Will", "signed", "Counsel", "Two witnesses"]);
  await assert.rejects(admin.saveDocument(db, owner, ada.id, { name: "" }, will), { field: "name" });
  await assert.rejects(admin.saveDocument(db, owner, ada.id, { name: "Trust" }), { field: "state" });
});

test("a request can be deleted for good", async () => {
  await storeConsultation(
    db,
    cleanConsultation({ name: "Spam", email: "spam@example.com", consent: true }),
    null,
  );
  const request = (await admin.listConsultations(db)).find(({ name }) => name === "Spam");
  assert.ok(request);
  assert.ok(await admin.removeConsultation(db, owner, request.id));
  assert.equal(await admin.readConsultation(db, request.id), null);
  assert.equal(await admin.removeConsultation(db, owner, request.id), false);
});

test("an account is closed only with its reference, never for someone on the team", async () => {
  const ada = await person(db, { name: "Ada Leaves" });
  const ann = await person(db, { name: "Ann Stays", role: "admin" });
  await admin.saveDocument(db, owner, ada.id, { name: "Will of Ada Leaves", state: "draft" });

  assert.equal(await admin.closeMember(db, owner, ada.id, "CR-WRONG"), "mismatch");
  assert.equal(await admin.closeMember(db, owner, ann.id, ann.reference), "on-team");
  assert.equal(await admin.closeMember(db, owner, ada.id, ada.reference.toLowerCase()), "closed");
  assert.equal(await admin.closeMember(db, owner, ada.id, ada.reference), "not-found");
  assert.ok(await admin.readMemberFile(db, ann.id));

  const log = JSON.stringify(await admin.listActivity(db));
  assert.ok(log.includes("member.closed"));
  assert.ok(!log.includes("Ada Leaves") && !log.includes(ada.reference), "the log no longer names them");
});

test("the log keeps no name of someone who joined the team and then left for good", async () => {
  const sam = await person(db, { name: "Sam Passing" });
  const token = await admin.createInvite(db, owner, { label: "Sam Passing", role: "admin" });
  await admin.acceptInvite(db, sam, token);
  await admin.setRole(db, owner, sam.id, "owner");
  await admin.setRole(db, owner, sam.id, "member");
  const spare = await admin.createInvite(db, owner, { label: "Sam Passing", role: "admin" });
  const { invites } = await admin.listTeam(db);
  const unused = invites.find((invite) => invite.label === "Sam Passing");
  assert.ok(unused && (await admin.revokeInvite(db, owner, unused.id)));
  assert.equal(await admin.readInvite(db, spare), null);
  await member.deleteAccount(db, sam.id);

  const about = (await admin.listActivity(db)).filter((entry) => entry.actorReference !== sam.reference);
  assert.ok(!JSON.stringify(about).includes("Sam Passing"));
  assert.ok(!JSON.stringify(about).includes(sam.reference));
});

/* An action is a public address, so the check on who may call it must be the first thing it does. */
test("every action says who may use it before it does anything", async () => {
  const allowed: Record<string, { guards: string[]; except: string[] }> = {
    auth: { guards: ["asVisitor", "asMember"], except: ["signOut"] },
    member: { guards: ["asMember"], except: [] },
    admin: { guards: ["asTeam"], except: ["claimOwnership", "acceptInvite"] },
  };
  for (const [file, { guards, except }] of Object.entries(allowed)) {
    const source = await readFile(new URL(`../src/server/actions/${file}.ts`, import.meta.url), "utf8");
    assert.ok(source.startsWith('"use server";'), file);
    const actions = [
      ...source.matchAll(/export async function (\w+)\([\s\S]*?\): Promise<[\s\S]*?> \{\n\s*(.*)/g),
    ];
    assert.equal(actions.length, source.match(/^export async function /gm)?.length, `${file}: all read`);
    for (const [, name, firstLine] of actions) {
      if (except.includes(name)) continue;
      assert.ok(
        guards.some((guard) => firstLine.startsWith(`return ${guard}(`)),
        `${file}.${name} starts with: ${firstLine}`,
      );
    }
  }
});

test("the log has words for everything that is written in it", async () => {
  const files = ["src/server/core/admin.ts", "src/server/actions/admin.ts"];
  const source = (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");
  const written = new Set(source.match(/(?<=")(consultation|member|team)\.[a-z-]+(?=")/g));
  assert.ok(written.size > 10);
  for (const action of [...written, "voice.published", "voice.declined", "voice.taken-down"]) {
    const [sentence] = tell({ action, detail: "" } as admin.Activity);
    assert.notEqual(sentence, action, `no words for ${action}`);
  }
});
