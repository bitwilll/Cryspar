import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { asKept } from "@/components/portal/letters/words";
import { EMPTY_ANSWERS, EMPTY_LEGACY, LIMITS, VOICE_CONSENT } from "@/lib/account/model";
import { type Actor, replyToMember, saveDocument, setMilestone } from "@/server/core/admin";
import { cleanConsultation, storeConsultation } from "@/server/core/consultations";
import type { Database } from "@/server/core/database";
import * as member from "@/server/core/member";
import { markRecoverySaved, newRecovery, openSession } from "@/server/core/sessions";
import * as voices from "@/server/core/voices";
import { freshDatabase, person } from "./support/setup";

let db: Database;
before(async () => {
  db = await freshDatabase();
});

const letter = { to: "family", toName: "Noor", title: "For later", body: "Dear Noor, hello." };

test("one member can never reach another's letters or people", async () => {
  const [ada, eve] = [await person(db), await person(db)];
  const { id } = await member.startLetter(db, ada.id, letter);
  await member.savePerson(db, ada.id, { name: "Noor", role: "family" });
  const [noor] = await member.listPeople(db, ada.id);

  assert.equal(await member.readLetter(db, eve.id, id), null);
  assert.equal(await member.saveLetter(db, eve.id, id, { ...letter, body: "Changed" }), null);
  assert.equal(await member.setLetterSealed(db, eve.id, id, true), false);
  assert.equal(await member.removeLetter(db, eve.id, id), false);
  assert.equal(await member.savePerson(db, eve.id, { name: "Eve", role: "family" }, noor.id), false);
  assert.equal(await member.markPerson(db, eve.id, noor.id, "first"), false);
  assert.equal(await member.removePerson(db, eve.id, noor.id), false);
  assert.deepEqual(await member.listLetters(db, eve.id), []);
  assert.deepEqual(await member.listPeople(db, eve.id), []);

  assert.equal((await member.readLetter(db, ada.id, id))?.body, letter.body);
  assert.equal((await member.listPeople(db, ada.id))[0].name, "Noor");
});

test("answers are kept one step at a time, and only known answers are kept", async () => {
  const ada = await person(db);
  await member.saveAnswers(db, ada.id, { callName: "Ada", forWhom: "me" });
  await member.saveAnswers(db, ada.id, { reasons: ["time", "people"] });
  const answers = await member.saveAnswers(db, ada.id, {
    interest: "platinum" as never,
    reasons: ["people", "nonsense" as never, "people"],
    ownWords: "Because\r\nI am curious.\u0000",
    unknown: "x",
  } as never);
  assert.deepEqual(answers, {
    callName: "Ada",
    country: "",
    forWhom: "me",
    travel: null,
    reasons: ["people"],
    ownWords: "Because\nI am curious.",
    interest: null,
    pace: null,
  });

  await member.saveOnboardingStep(db, ada.id, 4);
  await member.saveOnboardingStep(db, ada.id, 2);
  await member.saveOnboardingStep(db, ada.id, Number.NaN);
  const [row] = await db.query("select onboarding_step from users where id = $1", [ada.id]);
  assert.equal(row.onboarding_step, 4, "going back to change an answer loses nothing");
});

test("a sealed letter stays as it is until it is opened again", async () => {
  const ada = await person(db);
  const { id } = await member.startLetter(db, ada.id, letter);
  assert.equal((await member.readOpenings(db, ada.id, 3)).get(id), letter.body.slice(0, 3));
  assert.ok(await member.setLetterSealed(db, ada.id, id, true));
  assert.equal((await member.readOpenings(db, ada.id, 3)).size, 0, "the list shows no word of a sealed letter");
  assert.equal(await member.saveLetter(db, ada.id, id, { ...letter, body: "Changed" }), null);
  assert.equal((await member.readLetter(db, ada.id, id))?.body, letter.body);
  await member.setLetterSealed(db, ada.id, id, false);
  assert.ok(await member.saveLetter(db, ada.id, id, { ...letter, body: "One two three. " }));
  const saved = await member.readLetter(db, ada.id, id);
  assert.equal(saved?.body, "One two three. ", "a space typed at the end is kept");
  assert.equal(saved?.words, 3);
  const [summary] = await member.listLetters(db, ada.id);
  assert.ok(!("body" in summary));
  assert.equal(summary.words, 3, "the list knows the length without reading the letter");
});

test("nobody can keep more letters or people than there is room for, however fast they add them", async () => {
  const ada = await person(db);
  await db.query(
    `insert into letters (user_id, addressed) select $1, 'family' from generate_series(1, $2::int)`,
    [ada.id, LIMITS.letters - 1],
  );
  await db.query(
    `insert into people (user_id, name, role) select $1, 'Noor', 'family' from generate_series(1, $2::int)`,
    [ada.id, LIMITS.people - 1],
  );
  const letters = await Promise.allSettled(
    Array.from({ length: 6 }, (_, n) => member.startLetter(db, ada.id, { ...letter, title: `Letter ${n}` })),
  );
  assert.equal(letters.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal((await member.listLetters(db, ada.id)).length, LIMITS.letters);
  const people = await Promise.allSettled(
    Array.from({ length: 6 }, () => member.savePerson(db, ada.id, { name: "Sam", role: "friend" })),
  );
  assert.equal(people.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal((await member.listPeople(db, ada.id)).length, LIMITS.people);
});

test("a letter is saved only over the version its writer has seen", async () => {
  const ada = await person(db);
  const { id, savedAt: seen } = await member.startLetter(db, ada.id, { ...letter, body: "" });
  const save = async (body: string, since?: unknown) => {
    // The embedded database counts in milliseconds.
    await new Promise((resolve) => setTimeout(resolve, 3));
    return member.saveLetter(db, ada.id, id, { ...letter, body }, since);
  };
  const next = await save("In this window", seen);
  assert.ok(next && next !== seen);
  assert.equal(await save("In an old one", seen), null);
  assert.equal((await member.readLetter(db, ada.id, id))?.body, "In this window");
  assert.ok(await save("Having seen it", next));
});

test("a letter or a message that is sent twice is kept once", async () => {
  const [ada, eve] = [await person(db), await person(db)];
  const later = () => new Promise((resolve) => setTimeout(resolve, 3));
  const twice = <T,>(send: () => Promise<T>) => Promise.all([send(), send()]);

  // A browser repeats a request by itself when the connection breaks off, so both can arrive at once.
  const [begun, again] = await twice(() => member.startLetter(db, ada.id, letter));
  assert.deepEqual(again, begun);
  assert.notEqual((await member.startLetter(db, eve.id, letter)).id, begun.id, "each member has their own");
  await later();
  const next = { ...letter, body: "And one line more." };
  const save = (page: typeof letter) => member.saveLetter(db, ada.id, begun.id, page, begun.savedAt);
  assert.ok((await twice(() => save(next))).every(Boolean), "the version has moved on, but to these very words");
  assert.equal(await save({ ...letter, body: "Older words" }), null);
  assert.equal((await member.readLetter(db, ada.id, begun.id))?.body, next.body);
  // Once it has been written in, the same beginning is another letter, even if those are its words again.
  const now = await member.readLetter(db, ada.id, begun.id);
  assert.ok(await member.saveLetter(db, ada.id, begun.id, letter, now?.updatedAt));
  const second = await member.startLetter(db, ada.id, letter);
  assert.notEqual(second.id, begun.id);
  // So it is when the first one is closed, or from yesterday.
  assert.ok(await member.setLetterSealed(db, eve.id, (await member.startLetter(db, eve.id, letter)).id, true));
  await member.startLetter(db, eve.id, letter);
  assert.equal((await member.listLetters(db, eve.id)).length, 2);
  await db.query(
    "update letters set created_at = now() - interval '1 day', updated_at = now() - interval '1 day' where id = $1",
    [second.id],
  );
  assert.notEqual((await member.startLetter(db, ada.id, letter)).id, second.id);
  assert.equal((await member.listLetters(db, ada.id)).length, 3);

  const said = async () => (await member.listMessages(db, ada.id)).map(({ body }) => body);
  assert.deepEqual((await twice(() => member.sendMessage(db, ada.id, "Any news?"))).toSorted(), [false, true]);
  assert.deepEqual(await said(), ["Any news?"], "and the team is told once");
  await later();
  await member.sendMessage(db, ada.id, "About the visit.");
  await later();
  await member.sendMessage(db, ada.id, "Any news?");
  assert.deepEqual(await said(), ["Any news?", "About the visit.", "Any news?"], "not after something else");
  await db.query("update messages set sent_at = sent_at - interval '1 hour' where user_id = $1", [ada.id]);
  await member.sendMessage(db, ada.id, "Any news?");
  assert.equal((await said()).length, 4, "nor an hour later");
  await member.sendMessage(db, eve.id, "Thank you.");
  await replyToMember(db, ada as Actor, eve.id, "Thank you.");
  assert.equal((await member.listMessages(db, eve.id)).length, 2, "nor when the other side says it");
});

test("a page knows its own letter again by what the server keeps of it", async () => {
  const ada = await person(db);
  const written = { ...letter, to: "family" as const, title: " For later ", body: "\n\nDear Noor, hello.\n\n" };
  const { id } = await member.startLetter(db, ada.id, written);
  const kept = await member.readLetter(db, ada.id, id);
  assert.ok(kept);
  assert.equal(asKept(kept), asKept(written));
  assert.notEqual(asKept(kept), asKept({ ...written, body: "Dear Noor, goodbye." }));
});

test("onboarding goes on with the first person to call and the letter that is open", async () => {
  const ada = await person(db);
  assert.deepEqual(await member.readBeginning(db, ada.id), {
    answers: EMPTY_ANSWERS,
    person: null,
    letter: null,
    codeKept: false,
  });
  await member.savePerson(db, ada.id, { name: "Noor", role: "family" });
  await member.savePerson(db, ada.id, { name: "Sam", role: "friend", first: true });
  const open = await member.startLetter(db, ada.id, letter);
  await new Promise((resolve) => setTimeout(resolve, 3));
  const closed = await member.startLetter(db, ada.id, { ...letter, title: "The one after" });
  await member.setLetterSealed(db, ada.id, closed.id, true);
  await markRecoverySaved(db, ada.id, await newRecovery(db, ada.id));

  const now = await member.readBeginning(db, ada.id);
  assert.equal(now.person?.name, "Sam");
  assert.equal(now.letter?.id, open.id);
  assert.equal(now.letter?.updatedAt, open.savedAt, "so a page can tell whether it is behind");
  assert.ok(now.letter && !("body" in now.letter));
  assert.equal(now.codeKept, true);
});

test("text that is cut short never ends in half an emoji, which could not be stored", async () => {
  const ada = await person(db);
  const body = `${"a".repeat(LIMITS.letterBody - 1)}🌊`;
  const { id } = await member.startLetter(db, ada.id, { ...letter, body });
  assert.ok(await member.saveLetter(db, ada.id, id, { ...letter, body }));
  assert.equal((await member.readLetter(db, ada.id, id))?.body, "a".repeat(LIMITS.letterBody - 1));
  await member.saveWishes(db, ada.id, `${"b".repeat(LIMITS.wishes - 1)}🌊`, [""]);
  assert.equal((await member.readPlan(db, ada.id)).wishes, "b".repeat(LIMITS.wishes - 1));
});

test("at most one person is called first", async () => {
  const ada = await person(db);
  await member.savePerson(db, ada.id, { name: "Noor", role: "family", first: true });
  await member.savePerson(db, ada.id, { name: "Sam", role: "friend", first: true });
  const people = await member.listPeople(db, ada.id);
  assert.deepEqual(people.map((entry) => [entry.name, entry.first]), [["Sam", true], ["Noor", false]]);
  await assert.rejects(member.savePerson(db, ada.id, { name: " " }), { field: "name" });
  await assert.rejects(member.savePerson(db, ada.id, { name: "Lee", email: "lee@" }), {
    field: "email",
  });
  for (const phone of ["lee@example.com", "12", "by letter"]) {
    await assert.rejects(member.savePerson(db, ada.id, { name: "Lee", phone }), { field: "phone" }, phone);
  }
  for (const phone of ["+46 8 555 0142", "(020) 7946-0018 ext. 4", "٠١٢ ٣٤٥ ٦٧٨"]) {
    await member.savePerson(db, ada.id, { name: "Lee", phone });
  }
});

test("the same person can be sent twice and is on the list once", async () => {
  const [ada, eve] = [await person(db), await person(db)];
  const jordan = { name: "Jordan", role: "family", first: true };
  const list = async () => (await member.listPeople(db, ada.id)).map(({ id, name, first }) => [id, name, first]);
  const id = randomUUID();
  assert.equal(await member.savePerson(db, ada.id, jordan, id), false);
  assert.ok(await member.savePerson(db, ada.id, jordan, id, jordan));
  const lind = { ...jordan, name: "Jordan Lind" };
  assert.ok(await member.savePerson(db, ada.id, lind, id, lind));
  assert.deepEqual(await list(), [[id, "Jordan Lind", true]]);

  // Nobody gets at someone on another member's list this way.
  assert.equal(await member.savePerson(db, eve.id, { name: "Eve" }, id, { ...jordan, name: "Eve" }), false);
  assert.deepEqual(await list(), [[id, "Jordan Lind", true]]);
  assert.deepEqual(await member.listPeople(db, eve.id), []);

  // Taken off the list in another window meanwhile, they are added again: all of them, not only the change.
  await member.removePerson(db, ada.id, id);
  assert.ok(await member.savePerson(db, ada.id, { phone: "+46 8 555 0142" }, id, { ...lind, phone: "+46 8 555 0142" }));
  assert.deepEqual(await list(), [[id, "Jordan Lind", true]]);
  assert.equal((await member.listPeople(db, ada.id))[0].phone, "+46 8 555 0142");

  // But not in the place of whoever is called first by now, unless that is said.
  await member.removePerson(db, ada.id, id);
  await member.savePerson(db, ada.id, { name: "Sam", role: "friend" });
  const [[sam]] = await list();
  await member.savePerson(db, ada.id, { email: "lind@example.com" }, id, { ...lind, first: undefined });
  assert.deepEqual(await list(), [[sam, "Sam", true], [id, "Jordan Lind", false]]);
});

test("what an older page does is not done to whoever has been written over the person it shows", async () => {
  const ada = await person(db);
  const id = randomUUID();
  const kim = { name: "Kim", role: "family", phone: "+46 8 555 0142" };
  await member.savePerson(db, ada.id, kim, id, kim);
  await member.savePerson(db, ada.id, { name: "Noor", phone: "+46 8 555 0100" }, id);
  const before = await member.listPeople(db, ada.id);

  assert.equal(await member.markPerson(db, ada.id, id, "knows", ["Kim"]), false);
  assert.equal(await member.savePerson(db, ada.id, { phone: "+46 8 555 0177" }, id, null, ["Kim"]), false);
  assert.equal(await member.removePerson(db, ada.id, id, ["Kim"]), false);
  assert.deepEqual(await member.listPeople(db, ada.id), before);

  // A new name can be sent twice, when the first answer was lost.
  for (let time = 0; time < 2; time++) {
    assert.ok(await member.savePerson(db, ada.id, { name: "Noor Lind" }, id, null, ["Noor"]));
  }
  assert.ok(await member.markPerson(db, ada.id, id, "knows", ["Noor Lind"]));
  assert.ok(await member.savePerson(db, ada.id, { phone: "" }, id, null, ["Noor Lind"]));
  const [{ name, phone, knows, first }] = await member.listPeople(db, ada.id);
  assert.deepEqual([name, phone, knows, first], ["Noor Lind", "", true, true]);
  assert.ok(await member.removePerson(db, ada.id, id, ["Noor Lind"]));
});

test("a page that sent a new name and heard nothing knows someone by both names, and nobody else", async () => {
  const ada = await person(db);
  const id = randomUUID();
  const maria = { name: "Maria", role: "family", first: true };
  const lind = { ...maria, name: "Maria Lind" };
  const there = async () => (await member.listPeople(db, ada.id)).map(({ name, phone }) => [name, phone]);
  // The new name stands here as it was typed.
  const names = ["Maria", " Maria  Lind "];

  // She was sent as someone new, and then with the new name: once in vain, and once so that only the answer was lost.
  for (const now of [maria, lind, lind]) assert.ok(await member.savePerson(db, ada.id, now, id, now, names));
  assert.ok(await member.savePerson(db, ada.id, { phone: "+46 8 555 0142" }, id, lind, names));
  assert.deepEqual(await there(), [["Maria Lind", "+46 8 555 0142"]]);

  // Carl has been written over her on another device. He is not changed, taken off, or added to.
  await member.savePerson(db, ada.id, { name: "Carl", phone: "+46 8 555 0100" }, id);
  assert.equal(await member.savePerson(db, ada.id, lind, id, lind, names), false);
  assert.equal(await member.savePerson(db, ada.id, { phone: "" }, id, lind, names), false);
  assert.equal(await member.markPerson(db, ada.id, id, "knows", names), false);
  assert.equal(await member.removePerson(db, ada.id, id, names), false);
  assert.deepEqual(await there(), [["Carl", "+46 8 555 0100"]]);

  // A page that has nothing to say about names gets at whoever is there. So does one that says it wrong.
  for (const unsaid of [undefined, null, [], "Maria", { 0: "Maria" }]) {
    assert.ok(await member.markPerson(db, ada.id, id, "knows", unsaid), JSON.stringify(unsaid));
  }
  assert.equal(await member.removePerson(db, ada.id, id, [null, 7]), false);
  assert.ok(await member.removePerson(db, ada.id, id, ["Maria", "Carl"]));
  assert.deepEqual(await there(), []);
});

test("someone is told about, and taken off, by whichever of the two names is there", async () => {
  const ada = await person(db);
  const names = ["Maria", "Maria Lind"];
  for (const name of names) {
    const id = randomUUID();
    await member.savePerson(db, ada.id, { name, role: "family" }, id, { name, role: "family" });
    assert.ok(await member.markPerson(db, ada.id, id, "knows", names), name);
    assert.deepEqual((await member.listPeople(db, ada.id)).map(({ knows }) => knows), [true]);
    assert.ok(await member.removePerson(db, ada.id, id, names), name);
    assert.deepEqual(await member.listPeople(db, ada.id), []);
  }
});

test("someone new is not written over whoever has their id, and takes the first place from nobody", async () => {
  const ada = await person(db);
  const id = randomUUID();
  const carl = { name: "Carl", role: "friend", phone: "+46 8 555 0100" };
  await member.savePerson(db, ada.id, carl, id, carl, ["Carl"]);
  await member.savePerson(db, ada.id, { name: "Dora", role: "friend", first: true });
  const before = await member.listPeople(db, ada.id);

  // Two tabs can begin as copies of each other, with the same id for whoever is added in them.
  const maria = { name: "Maria", role: "family", first: true };
  assert.equal(await member.savePerson(db, ada.id, maria, id, maria, ["Maria"]), false);
  assert.deepEqual(await member.listPeople(db, ada.id), before);
});

test("what is left out about someone stays as it is saved", async () => {
  const ada = await person(db);
  const people = () => member.listPeople(db, ada.id);
  const rest = async () =>
    (await people()).map(({ relationship, email, phone, knows }) => [relationship, email, phone, knows]);
  const kim = { name: "Kim", role: "family", first: true };
  const id = randomUUID();
  assert.ok(await member.savePerson(db, ada.id, kim, id, kim));
  assert.deepEqual(await rest(), [["", "", "", false]]);

  const told = { relationship: "Sister", email: "kim@example.com", phone: "+46 8 555 0142", knows: true };
  await member.savePerson(db, ada.id, { ...kim, ...told }, id);
  await member.savePerson(db, ada.id, { name: "Kim Lind", role: "friend", email: "lind@example.com" }, id);
  assert.deepEqual(await rest(), [["Sister", "lind@example.com", "+46 8 555 0142", true]]);
  const firsts = async () => (await people()).filter(({ first }) => first).map(({ name }) => name);
  assert.deepEqual(await firsts(), ["Kim Lind"]);

  // Nor does an older page turn back the name, the part they play, or who is called first.
  await member.savePerson(db, ada.id, { name: "Sam", role: "friend", first: true });
  assert.ok(await member.savePerson(db, ada.id, { relationship: "My sister" }, id));
  const [sam, lind] = await people();
  assert.deepEqual([sam.name, sam.first], ["Sam", true]);
  assert.deepEqual([lind.name, lind.role, lind.first, lind.relationship], ["Kim Lind", "friend", false, "My sister"]);

  // Who is called first changes when it is said, and there is never more than one.
  await member.savePerson(db, ada.id, { first: true }, id);
  assert.deepEqual(await firsts(), ["Kim Lind"]);
  await member.savePerson(db, ada.id, { first: false }, id);
  assert.deepEqual(await firsts(), []);
  await member.removePerson(db, ada.id, sam.id);

  // Someone has a name all the same, on the list and when they are added.
  await assert.rejects(member.savePerson(db, ada.id, { name: " " }, id), { field: "name" });
  await assert.rejects(member.savePerson(db, ada.id, { role: "friend" }), { field: "name" });
  await assert.rejects(member.savePerson(db, ada.id, {}, randomUUID(), { role: "friend" }), { field: "name" });

  // An empty answer is one.
  await member.savePerson(db, ada.id, { ...kim, relationship: "", email: "", phone: "", knows: false }, id);
  assert.deepEqual(await rest(), [["", "", "", false]]);
});

test("someone new is called first when nobody is, unless it is said otherwise", async () => {
  const ada = await person(db);
  const add = (name: string, first?: boolean) => member.savePerson(db, ada.id, { name, role: "friend", first });
  const list = async () =>
    (await member.listPeople(db, ada.id)).map(({ name, first }) => (first ? `${name}, first` : name)).sort();

  await add("Ana", false);
  assert.deepEqual(await list(), ["Ana"]);
  await add("Bo");
  await add("Cleo");
  assert.deepEqual(await list(), ["Ana", "Bo, first", "Cleo"]);
  await add("Dina", true);
  assert.deepEqual(await list(), ["Ana", "Bo", "Cleo", "Dina, first"]);
});

test("a mark on someone changes nothing else, and nobody loses theirs to a save that failed", async () => {
  const ada = await person(db);
  const noor = { name: "Noor", role: "family", relationship: "Daughter", phone: "+46 8 555 0142", first: true };
  await member.savePerson(db, ada.id, noor);
  await member.savePerson(db, ada.id, { name: "Sam", role: "friend", email: "sam@example.com" });
  const people = async () => (await member.listPeople(db, ada.id)).toSorted((a, b) => a.name.localeCompare(b.name));
  const [before, sam] = await people();

  assert.ok(await member.markPerson(db, ada.id, before.id, "knows"));
  const [told] = await people();
  assert.deepEqual({ ...told, updatedAt: "" }, { ...before, knows: true, updatedAt: "" });

  assert.ok(await member.markPerson(db, ada.id, sam.id, "first"));
  assert.deepEqual((await people()).map(({ first, knows }) => [first, knows]), [[false, true], [true, false]]);
  assert.equal((await people())[1].email, "sam@example.com");

  // Someone who was removed in another window cannot take the place of whoever has it.
  await member.removePerson(db, ada.id, before.id);
  assert.equal(await member.markPerson(db, ada.id, before.id, "first"), false);
  assert.equal(await member.savePerson(db, ada.id, noor, before.id), false);
  assert.deepEqual((await people()).map(({ name, first }) => [name, first]), [["Sam", true]]);
});

/** Kim is called first and knows. Dan stands below her. */
async function kimAndDan() {
  const ada = await person(db);
  const [kim, dan] = [randomUUID(), randomUUID()];
  await member.savePerson(db, ada.id, { name: "Kim", role: "family", first: true, knows: true }, kim, { name: "Kim", first: true, knows: true });
  await member.savePerson(db, ada.id, { name: "Dan", role: "friend" }, dan, { name: "Dan", role: "friend" });
  const list = async () =>
    (await member.listPeople(db, ada.id)).map(({ name, first, knows }) => ({ name, first, knows }));
  return { ada, kim, dan, list };
}

test("telling someone takes the first place from nobody", async () => {
  const { ada, dan, list } = await kimAndDan();
  await member.markPerson(db, ada.id, dan, "knows");
  assert.deepEqual(await list(), [
    { name: "Kim", first: true, knows: true },
    { name: "Dan", first: false, knows: true },
  ]);
});

test("whoever is called first again still knows, and nobody else knows for that", async () => {
  const { ada, kim, dan, list } = await kimAndDan();
  await member.markPerson(db, ada.id, dan, "first");
  await member.markPerson(db, ada.id, kim, "first");
  assert.deepEqual(await list(), [
    { name: "Kim", first: true, knows: true },
    { name: "Dan", first: false, knows: false },
  ]);
});

test("whom one member calls first is nothing to another member's list", async () => {
  const eve = await kimAndDan();
  const { ada, dan } = await kimAndDan();
  await member.markPerson(db, ada.id, dan, "first");
  await member.savePerson(db, ada.id, { name: "Noor", first: true });
  assert.deepEqual(await eve.list(), [
    { name: "Kim", first: true, knows: true },
    { name: "Dan", first: false, knows: false },
  ]);
});

test("two people can have the same name, and only one of them is taken off", async () => {
  const { ada, dan, list } = await kimAndDan();
  await member.savePerson(db, ada.id, { name: "Dan", role: "family" });
  assert.equal(await member.removePerson(db, ada.id, dan, ["Dan"]), true);
  assert.deepEqual(
    (await list()).map(({ name }) => name),
    ["Kim", "Dan"],
  );
});

test("the legacy draft is cleaned, and shares over 100% are refused", async () => {
  const ada = await person(db);
  const heirs = [
    { id: "a", name: "Noor", relationship: "Daughter", share: 60 },
    { id: "b", name: "Sam", relationship: "Brother", share: 40 },
    { id: "b", name: "Twice", relationship: "", share: 10 },
    { id: "c", name: "", relationship: "", share: 10 },
  ];
  const draft = { reserveShare: 23, heirs, holdsBitcoin: "yes" };
  const { kept: saved } = await member.saveLegacy(db, ada.id, draft, [EMPTY_LEGACY]);
  assert.equal(saved.reserveShare, 25);
  assert.deepEqual(saved.heirs.map((heir) => heir.name), ["Noor", "Sam"]);
  assert.equal(saved.holdsBitcoin, false);
  const over = [{ id: "a", name: "Noor", share: 70 }, { id: "b", name: "Sam", share: 40 }];
  await assert.rejects(member.saveLegacy(db, ada.id, { heirs: over }, [saved]), { field: "heirs" });
  assert.equal((await member.readPlan(db, ada.id)).legacy.heirs[0].share, 60, "the last good draft stays");
});

test("a window left open never saves over what another one wrote since", async () => {
  const ada = await person(db);
  const wishes = async () => (await member.readPlan(db, ada.id)).wishes;
  // Both windows open on the empty page, and one of them writes.
  const first = await member.saveWishes(db, ada.id, "Call Noor. ", [""]);
  const { updatedAt } = await member.readPlan(db, ada.id);
  assert.deepEqual(first, { saved: true, kept: "Call Noor.", at: updatedAt }, "a page can tell which is newer");
  assert.deepEqual(await member.saveWishes(db, ada.id, "Call Sam.", [""]), { ...first, saved: false });
  assert.equal(await wishes(), "Call Noor.");
  // Having seen it, the other one may.
  assert.equal((await member.saveWishes(db, ada.id, "Call Sam.", ["", "Call Noor."])).saved, true);
  // An answer that got lost: the same words again, and the next ones after them.
  assert.equal((await member.saveWishes(db, ada.id, "Call Sam.", ["Call Noor."])).saved, true);
  assert.equal((await member.saveWishes(db, ada.id, "Call Sam first.", ["Call Noor.", " Call Sam. "])).saved, true);
  assert.equal((await member.saveWishes(db, ada.id, "Nonsense", "Call Sam first.")).saved, false);
  assert.equal(await wishes(), "Call Sam first.");

  const quarter = { ...EMPTY_LEGACY, reserveShare: 25 };
  assert.equal((await member.saveLegacy(db, ada.id, quarter, [EMPTY_LEGACY])).saved, true);
  const late = await member.saveLegacy(db, ada.id, { ...EMPTY_LEGACY, notes: "Old" }, [EMPTY_LEGACY]);
  assert.deepEqual([late.saved, late.kept], [false, quarter]);
  assert.equal((await member.saveLegacy(db, ada.id, { ...quarter, notes: "New" }, [late.kept])).saved, true);
  assert.equal((await member.readPlan(db, ada.id)).legacy.notes, "New");
});

test("the overview counts what is really done", async () => {
  const ada = await person(db);
  const before = await member.readOverview(db, ada.id);
  assert.ok(before.own.every((step) => !step.done));
  assert.ok(before.together.every((step) => step.state === "todo"));

  await member.finishOnboarding(db, ada.id);
  await member.savePerson(db, ada.id, { name: "Noor", role: "family" });
  await member.startLetter(db, ada.id, { ...letter, body: "" });
  await member.saveLegacy(db, ada.id, { reserveShare: 10 }, [EMPTY_LEGACY]);
  await newRecovery(db, ada.id);
  const after = await member.readOverview(db, ada.id);
  const done = after.own.filter((step) => step.done).map((step) => step.id);
  assert.deepEqual(done, ["plan", "person", "legacy"], "an empty letter and an unsaved code do not count");
});

test("a step counts however it was taken", async () => {
  const done = async (userId: string) =>
    (await member.readOverview(db, userId)).own.filter((step) => step.done).map((step) => step.id);

  const ada = await person(db);
  await member.saveLegacy(db, ada.id, { ...EMPTY_LEGACY, holdsBitcoin: true }, [EMPTY_LEGACY]);
  assert.deepEqual(await done(ada.id), ["legacy"], "holding Bitcoin is a sketch as well");
  await member.saveLegacy(db, ada.id, EMPTY_LEGACY, [{ ...EMPTY_LEGACY, holdsBitcoin: true }]);
  assert.deepEqual(await done(ada.id), []);

  // The team may be finding a time for a talk that nobody has asked for here.
  const olive = await person(db, { name: "Olive", role: "owner" });
  await setMilestone(db, olive, ada.id, { id: "consultation", state: "underway" });
  assert.deepEqual(await done(ada.id), ["consultation"]);
});

test("a member's words are published only with consent, and leave the site when withdrawn", async () => {
  const [ada, eve] = [await person(db), await person(db)];
  const words = { quote: "I wanted the choice to be mine.", displayName: "Ada L.", connection: "Reading since 2026" };
  await assert.rejects(voices.submitVoice(db, ada.id, words), { field: "consent" });
  await assert.rejects(voices.submitVoice(db, ada.id, { ...words, consent: "true" }), { field: "consent" });
  await voices.submitVoice(db, ada.id, { ...words, consent: true });
  assert.deepEqual(await voices.listPublishedVoices(db), [], "nothing is public until it is approved");

  const [mine] = await voices.listOwnVoices(db, ada.id);
  assert.deepEqual(await voices.decideVoice(db, mine.id, "published"), { reference: ada.reference, done: "published" });
  const [published] = await voices.listPublishedVoices(db);
  assert.equal(published.quote, words.quote);
  assert.equal(published.isMember, false, "someone still deciding is not shown as a member");

  assert.deepEqual(await voices.withdrawVoice(db, eve.id, mine.id), { found: false, wasPublic: false });
  assert.deepEqual(await voices.withdrawVoice(db, ada.id, mine.id), { found: true, wasPublic: true });
  assert.deepEqual(await voices.listPublishedVoices(db), []);
  assert.equal(await voices.decideVoice(db, mine.id, "published"), "not-found", "withdrawn means withdrawn");

  // Words the team declined or took down could still be published, so they can be withdrawn as well.
  await voices.submitVoice(db, ada.id, { ...words, consent: true });
  const [again] = await voices.listOwnVoices(db, ada.id);
  await voices.decideVoice(db, again.id, "published");
  const down = await voices.decideVoice(db, again.id, "declined");
  assert.deepEqual(down, { reference: ada.reference, done: "taken-down" }, "the log says that it was on the website");
  assert.deepEqual(await voices.withdrawVoice(db, ada.id, again.id), { found: true, wasPublic: false });
  assert.equal(await voices.decideVoice(db, again.id, "published"), "not-found");
  assert.deepEqual(await voices.withdrawVoice(db, ada.id, again.id), { found: false, wasPublic: false });
});

test("someone on the team never appears among the members' words", async () => {
  const [ann, ada] = [await person(db, { role: "admin" }), await person(db)];
  const words = { quote: "Everyone here is wonderful.", displayName: "Ann", connection: "Member", consent: true };
  await voices.submitVoice(db, ann.id, words);
  const [hers] = await voices.listOwnVoices(db, ann.id);
  assert.equal(await voices.decideVoice(db, hers.id, "published"), "by-team");
  assert.deepEqual(await voices.listPublishedVoices(db), []);
  const review = (await voices.listVoicesForReview(db)).find((voice) => voice.id === hers.id);
  assert.deepEqual([review?.byTeam, review?.consent], [true, VOICE_CONSENT]);
  assert.deepEqual(await voices.decideVoice(db, hers.id, "declined"), { reference: ann.reference, done: "declined" });

  await voices.submitVoice(db, ada.id, words);
  const [theirs] = await voices.listOwnVoices(db, ada.id);
  await voices.decideVoice(db, theirs.id, "published");
  assert.equal((await voices.listPublishedVoices(db)).length, 1);
  await db.query("update users set role = 'admin' where id = $1", [ada.id]);
  assert.deepEqual(await voices.listPublishedVoices(db), [], "nor once they have joined it");
});

test("the download holds everything, and closing the account leaves nothing behind", async () => {
  const ada = await person(db, { name: "Ada Secretname" });
  await member.startLetter(db, ada.id, { ...letter, body: "SENTINEL-LETTER" });
  await member.savePerson(db, ada.id, { name: "SENTINEL-PERSON", role: "family" });
  await member.sendMessage(db, ada.id, "SENTINEL-MESSAGE");
  await member.saveWishes(db, ada.id, "SENTINEL-WISHES", [""]);
  await openSession(db, ada.id, { kind: "full", passkeyId: null, agent: "SENTINEL-AGENT" });
  await newRecovery(db, ada.id);
  await voices.submitVoice(db, ada.id, {
    quote: "SENTINEL-QUOTE and some more words.",
    displayName: "Ada",
    connection: "Member",
    consent: true,
  });
  await storeConsultation(
    db,
    cleanConsultation({ name: "Ada", email: "ada@example.com", message: "SENTINEL-REQUEST", consent: true }),
    ada.id,
  );
  const olive = await person(db, { name: "Olive" });
  await saveDocument(db, olive, ada.id, { name: "SENTINEL-DOCUMENT", state: "draft" });

  const copy = JSON.stringify(await member.exportAccount(db, ada.id));
  for (const word of ["LETTER", "PERSON", "MESSAGE", "WISHES", "QUOTE", "REQUEST"]) {
    assert.ok(copy.includes(`SENTINEL-${word}`), word);
  }

  assert.equal(await member.deleteAccount(db, ada.id), "deleted");
  const tables = await db.query<{ name: string }>(
    "select table_name as name from information_schema.tables where table_schema = 'public'",
  );
  for (const { name } of tables) {
    const rows = JSON.stringify(await db.query(`select * from "${name}"`));
    assert.ok(!rows.includes("SENTINEL"), `${name} still holds something`);
    assert.ok(!rows.includes(ada.id), `${name} still names the account`);
    assert.ok(!rows.includes(ada.reference), `${name} still holds the reference`);
    assert.ok(!rows.includes("Secretname"), `${name} still holds the name`);
  }
});

test("a consultation request is cleaned, and needs a name, an address and consent", () => {
  const good = { name: " Ada\nLovelace ", email: "ada@example.com", consent: "on", interest: "gold" };
  const request = cleanConsultation(good);
  assert.equal(request.name, "Ada Lovelace");
  assert.equal(request.interest, "not sure yet");
  assert.throws(() => cleanConsultation({ ...good, name: "A" }), { field: "name" });
  assert.throws(() => cleanConsultation({ ...good, email: "ada" }), { field: "email" });
  assert.throws(() => cleanConsultation({ ...good, consent: false }), { field: "consent" });
  assert.throws(() => cleanConsultation(null), { field: "name" });
});

test("a message that is too long for a request is refused, and never cut off without a word", () => {
  const good = { name: "Ada Lovelace", email: "ada@example.com", consent: "on" };
  const longest = "a".repeat(LIMITS.message);
  assert.equal(cleanConsultation({ ...good, message: ` ${longest}\n` }).message, longest);
  assert.throws(() => cleanConsultation({ ...good, message: `${longest}b` }), {
    field: "message",
    message: "This is 1 character longer than a request can be. Shorten it, or tell us the rest when we reply.",
  });
});
