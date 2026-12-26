/**
 * The page's own record of whoever is to be called first, with the real server
 * code and a real database behind it. The last test plays the question many
 * times over. Answers come late or are lost, or nothing arrives at all, and
 * whoever is visiting goes back, follows a link, looks away or loads the page
 * again at any moment.
 */
import "./support/alone.mjs";
import assert from "node:assert/strict";
import { before, test } from "node:test";
import type { Person, Result } from "@/lib/account/model";
import type { Database } from "@/server/core/database";
import { InputError, listPeople, removePerson, savePerson } from "@/server/core/member";
import { newPage, onPage, way } from "./support/page";
import { freshDatabase, person } from "./support/setup";

const { usePerson: recordOf } = await import("@/components/account/welcome/saving");

let db: Database;
before(async () => {
  db = await freshDatabase();
  Object.assign(globalThis, { window: globalThis });
});

type Fields = Pick<Person, "name" | "phone" | "email">;
const NOTHING: Fields = { name: "", phone: "", email: "" };
const only = ({ name, phone, email }: Fields): Fields => ({ name, phone, email });

const LIST_CHANGED: Result<unknown> = { ok: false, code: "not-found", error: "Your list has changed." };

/** A member with the question open in front of them, and what the two actions do once something arrives. */
async function atTheQuestion(already?: Fields) {
  const { id: member } = await person(db);
  if (already) await savePerson(db, member, { ...already, role: "family", first: true });
  const list = () => listPeople(db, member);

  let page = newPage();
  let saved: Person | null = null;
  const record = () => onPage(page, () => recordOf(saved));
  async function load() {
    saved = (await list()).find(({ first }) => first) ?? null;
    page = newPage();
    return saved;
  }

  async function serve(action: string, [first, second, third, fourth]: unknown[]): Promise<Result<unknown>> {
    try {
      if (action === "savePerson") {
        const done = await savePerson(db, member, first, String(second), third, fourth);
        return done ? { ok: true, data: null } : LIST_CHANGED;
      }
      const done = await removePerson(db, member, String(first), second);
      const isThere = (await list()).some(({ id }) => id === first);
      return done || !isThere ? { ok: true, data: null } : LIST_CHANGED;
    } catch (failure) {
      if (!(failure instanceof InputError)) throw failure;
      return { ok: false, code: "invalid", error: failure.message, field: failure.field };
    }
  }

  await load();
  way.send = serve;
  return { member, list, load, record, serve };
}

const ANN: Fields = { name: "Ann", phone: "+1 555 0100 01", email: "" };

test("a number without a name is nobody yet, and is kept to the page when someone leaves", async () => {
  const { list, record } = await atTheQuestion();
  way.send = async () => assert.fail("Something was sent.");
  record().describe({ phone: ANN.phone });
  assert.equal((await record().keep("page")).ok, true);
  assert.deepEqual(await list(), []);
  assert.equal(record().person.phone, ANN.phone);
});

test("half a number costs nobody the name beside it when someone leaves", async () => {
  const { list, record } = await atTheQuestion();
  record().describe({ name: "Ann", phone: "+1 5", email: "ann@" });
  await record().keep("page");
  assert.deepEqual((await list()).map(only), [{ ...NOTHING, name: "Ann" }]);
});

test("a number that is being changed stays as it was, but not under another name", async () => {
  const { list, load, record } = await atTheQuestion(ANN);
  record().describe({ phone: "+1 5" });
  await record().keep("page");
  assert.deepEqual((await list()).map(only), [ANN]);
  await load();
  record().describe({ name: "Ben", phone: "+1 5" });
  await record().keep("page");
  assert.deepEqual((await list()).map(only), [{ ...NOTHING, name: "Ben" }]);
});

test("looking away keeps someone new, and takes them back with their name", async () => {
  const { list, record } = await atTheQuestion();
  record().describe({ name: "An" });
  await record().keep("window");
  assert.deepEqual((await list()).map(only), [{ ...NOTHING, name: "An" }]);
  record().describe({ name: "" });
  await record().keep("window");
  assert.deepEqual(await list(), []);
});

test("looking away changes nobody who was named for certain", async () => {
  const { list, record } = await atTheQuestion(ANN);
  record().describe({ name: "Be", phone: "" });
  await record().keep("window");
  assert.deepEqual((await list()).map(only), [ANN]);
});

test("someone is known by a name that was sent and never answered", async () => {
  const { list, record, serve } = await atTheQuestion(ANN);
  way.send = async (action, args) => {
    await serve(action, args);
    throw new Error("The answer is lost.");
  };
  record().describe({ name: "Ben" });
  assert.equal((await record().keep()).ok, false);
  way.send = serve;
  record().describe({ name: "Cleo" });
  assert.equal((await record().keep()).ok, true);
  assert.deepEqual((await list()).map(only), [{ ...ANN, name: "Cleo" }]);
});

test("whoever was to go is not forgotten when no answer comes, and leaves nothing to the next", async () => {
  const { list, record, serve } = await atTheQuestion(ANN);
  way.send = async () => {
    throw new Error("Nothing arrives.");
  };
  assert.equal((await record().drop()).ok, false);
  assert.deepEqual(only(record().person), NOTHING);
  assert.equal(record().pending(), true);
  way.send = serve;
  record().describe({ name: "Ben" });
  await record().keep("window");
  assert.deepEqual((await list()).map(only), [{ ...NOTHING, name: "Ben" }]);
  assert.equal(record().pending(), false);
});

test("a press is about whoever was written then, also when it has to wait", async () => {
  for (const isOnItsWay of [true, false]) {
    const { list, record, serve } = await atTheQuestion();
    const { promise: arrival, resolve: arrive } = Promise.withResolvers<void>();
    way.send = async (action, args) => {
      await arrival;
      return serve(action, args);
    };
    record().describe({ name: "Ann" });
    const named = record().keep();
    if (isOnItsWay) await new Promise((goOn) => setImmediate(goOn));
    const dropped = record().drop();
    record().describe({ name: "Ben" });
    arrive();
    assert.equal((await named).ok, true);
    assert.equal((await dropped).ok, true);
    assert.deepEqual(await list(), []);
    assert.equal(record().pending(), true);
  }
});

test("a press saves what stood there then, and what they write until the answer is there waits for the next", async () => {
  for (const isOnItsWay of [true, false]) {
    const { list, record, serve } = await atTheQuestion(ANN);
    const { promise: arrival, resolve: arrive } = Promise.withResolvers<void>();
    way.send = async (action, args) => {
      await arrival;
      return serve(action, args);
    };
    record().describe({ name: "Anna" });
    const named = record().keep();
    if (isOnItsWay) await new Promise((goOn) => setImmediate(goOn));
    record().describe({ phone: "+46 70 55" });
    arrive();
    assert.equal((await named).ok, true);
    assert.deepEqual((await list()).map(only), [{ ...ANN, name: "Anna" }]);
    assert.equal(record().pending(), true);
  }
});

test("whoever another window has written over them is left alone", async () => {
  const carl: Fields = { name: "Carl", phone: "+46 8 555 0170", email: "" };
  for (const act of ["drop", "keep"] as const) {
    const { member, list, record } = await atTheQuestion(ANN);
    const [{ id }] = await list();
    await savePerson(db, member, carl, id);
    if (act === "keep") record().describe({ phone: "+1 555 0199 99" });
    assert.deepEqual(await record()[act](), LIST_CHANGED);
    assert.deepEqual((await list()).map(only), [carl]);
  }
});

test("a name that is emptied takes nobody off the list who was named for certain", async () => {
  for (const already of [ANN, undefined]) {
    const { list, record } = await atTheQuestion(already);
    if (!already) {
      record().describe(ANN);
      assert.equal((await record().keep()).ok, true);
    }
    record().describe({ name: "" });
    await record().keep("window");
    assert.deepEqual((await list()).map(only), [ANN]);
  }
});

test("whoever is named here is called first, also when another window has named somebody since", async () => {
  const { member, list, record } = await atTheQuestion();
  await savePerson(db, member, { name: "Dan", role: "friend" });
  record().describe({ name: "Ann" });
  assert.equal((await record().keep()).ok, true);
  assert.deepEqual((await list()).map(({ name, first }) => [name, first]), [["Ann", true], ["Dan", false]]);
});

/* ───────────── Many visits ───────────── */

/** The same visits every time, so that one that goes wrong can be played again. */
function dice(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/* Every name, number and address says whom it was written about, and is written only once. */
const nameOf = (whom: number, n: number) => `Person ${whom} ${n}`;
const phoneOf = (whom: number, n: number) => `+1 555 ${1000 + whom} ${1000 + n}`;
const emailOf = (whom: number, n: number) => `person.${whom}.${n}@example.org`;
function whomIn({ name, phone, email }: Fields): Set<number> {
  const said = [/^Person (\d+)/.exec(name), /^\+1 555 1(\d+)/.exec(phone), /^person\.(\d+)/.exec(email)];
  return new Set(said.filter((found) => found !== null).map((found) => Number(found[1])));
}

async function visit(seed: number): Promise<void> {
  const roll = dice(seed);
  const pick = <T>(from: readonly T[]): T => from[Math.floor(roll() * from.length)];
  const { list, load, record, serve } = await atTheQuestion();

  /* ── The way to the server ── */

  let good = false;
  let serving = 0;
  let mixedUp: Person | undefined;
  const held: ((arrives: boolean) => void)[] = [];
  const later = () => new Promise<boolean>((goOn) => held.push(goOn));

  way.send = async (action, args) => {
    const lost = () => new Error("No answer.");
    const goes = (chance: number) => good || roll() < chance;
    if (!goes(0.75) && !(await later())) throw lost();
    if (!goes(0.85)) throw lost();
    serving++;
    const result = await serve(action, structuredClone(args));
    mixedUp ??= (await list()).find((someone) => whomIn(someone).size > 1);
    serving--;
    if (!goes(0.75) && !(await later())) throw lost();
    if (!goes(0.75)) throw lost();
    return result;
  };

  /** Until the page and the server have done everything that is not held up. */
  async function quiet() {
    do await new Promise((goOn) => setImmediate(goOn));
    while (serving > 0);
  }

  /* ── The page ── */

  /** Whom the fields are about, and how many there have been. */
  let whom = 1;
  let everyone = 1;
  let written = 0;
  /** Who was confirmed, or stood there when the visitor left, and in which words. Nothing else is to be saved. */
  const meant = new Set<number>();
  const inWords = new Set<string>();
  function mean() {
    meant.add(whom);
    for (const words of Object.values(fields)) inWords.add(words);
  }
  /** What they have written, which is what has to stand in the fields. */
  let fields = NOTHING;
  /** The press that is waited for. The fields are held as long. */
  let waiting: object | null = null;

  function press(save: () => Promise<unknown>) {
    const pressed = (waiting = {});
    void save().then(() => {
      if (waiting === pressed) waiting = null;
    });
  }

  function write(what: Partial<Fields>) {
    fields = { ...fields, ...what };
    record().describe(what);
  }

  const steps = {
    write() {
      if (waiting) return;
      const n = ++written;
      const name = { name: nameOf(whom, n) };
      const phone = { phone: phoneOf(whom, n) };
      const email = { email: emailOf(whom, n) };
      write(pick([name, name, name, phone, phone, email, { name: "" }, { phone: "+1 5" }, { phone: "" }]));
    },
    goOn() {
      if (waiting || !fields.name) return;
      mean();
      press(record().keep);
    },
    nameNobody() {
      if (waiting || fields.name) return;
      whom = ++everyone;
      fields = NOTHING;
      press(record().drop);
    },
    goBackAndForward() {
      waiting = null;
    },
    followLinkAndReturn() {
      waiting = null;
      mean();
      void record().keep("page");
    },
    lookAway() {
      mean();
      void record().keep("window");
    },
    async loadAgain() {
      mean();
      if (record().pending()) void record().keep("window");
      await quiet();
      // The browser lets go of the page and of whatever is still on its way. That has arrived by then, or never will.
      while (held.length > 0) {
        held.shift()?.(roll() < 0.5);
        await quiet();
      }
      const saved = await load();
      waiting = null;
      fields = saved ? only(saved) : NOTHING;
      whom = saved ? [...whomIn(saved)][0] : ++everyone;
    },
    hearAtLast() {
      held.shift()?.(true);
    },
  };
  const often = ["write", "write", "write", "write", "goOn", "nameNobody", "hearAtLast"] as const;
  const ways = [...often, ...(Object.keys(steps) as (keyof typeof steps)[])];

  for (let left = 6 + Math.floor(roll() * 14); left > 0; left--) {
    await steps[pick(ways)]();
    await quiet();
    assert.equal(mixedUp, undefined, "somebody was given what was written about somebody else");
    assert.deepEqual(only(record().person), fields, "the fields do not say what was written");
    const people = await list();
    const onTheList = people.flatMap((someone) => [...whomIn(someone)]);
    assert.ok(onTheList.every((one) => meant.has(one)), "somebody was saved whom nobody has confirmed");
    const saved = people.flatMap((someone) => Object.values(only(someone)));
    assert.ok(saved.every((words) => words === "" || inWords.has(words)), "something was saved half written");
    assert.ok(onTheList.every((one) => one === whom) || record().pending(), "whoever was to go is forgotten");
  }

  /* ── Then the way is good again, and they finish what they began ── */

  good = true;
  while (held.length > 0) {
    steps.hearAtLast();
    await quiet();
  }
  if (fields.phone === "+1 5") write({ phone: "" });
  const { keep, drop } = record();
  assert.deepEqual(await (fields.name ? keep() : drop()), { ok: true, data: null });

  const people = await list();
  assert.deepEqual(people.map(only), fields.name ? [fields] : []);
  assert.equal(record().named, fields.name, "the plan names somebody else");
  assert.equal(record().pending(), false, "something is still to be saved");
  assert.equal(record().isBehind(people[0] ?? null), false, "the page thinks that something is newer");
}

test("whatever happens on the way, whoever is named is on the list once, with nobody else's number", async () => {
  for (let seed = 1; seed <= 500; seed++) {
    await visit(seed).catch((failure) => {
      throw new Error(`Visit ${seed}: ${failure.message}`, { cause: failure });
    });
  }
});
