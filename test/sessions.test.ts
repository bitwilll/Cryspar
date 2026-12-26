import assert from "node:assert/strict";
import { before, test } from "node:test";
import { type Database, migrate } from "@/server/core/database";
import { inboxOf } from "@/lib/input";
import { allow, network, sweep, waitFor } from "@/server/core/limits";
import { hash, newRecoveryCode, normalizeRecoveryCode, sameSecret } from "@/server/core/secrets";
import * as sessions from "@/server/core/sessions";
import { accountsOpen, databaseUrl } from "@/server/env";
import { calledBy } from "@/lib/account/names";
import { queryOf, safeNext } from "@/lib/account/routes";
import { isEmail, isId, line, mailto, paragraph } from "@/lib/input";
import { freshDatabase, person } from "./support/setup";

let db: Database;
before(async () => {
  db = await freshDatabase();
});

const full = { kind: "full", passkeyId: null, agent: "Safari on Mac" } as const;

test("migrations can run again, and at the same time, without harm", async () => {
  await Promise.all([migrate(db), migrate(db), migrate(db)]);
  const rows = await db.query("select version from schema_migrations");
  assert.equal(new Set(rows.map((row) => row.version)).size, rows.length);
});

test("another role reads nothing, even one that was given every right", async () => {
  await person(db, { name: "Grace Hopper" });
  const undo = new Error("undo");
  await assert.rejects(
    db.transaction(async (tx) => {
      await tx.script(`create role stranger;
        grant stranger to current_user with set true;
        grant usage on schema public to stranger;
        grant all on all tables in schema public to stranger;`);
      const tables = await tx.query<{ name: string }>(
        "select tablename as name from pg_tables where schemaname = 'public' order by 1",
      );
      assert.ok(tables.length > 15);
      // An empty table shows nothing either way, so look at each one's setting too.
      assert.deepEqual(
        await tx.query("select tablename from pg_tables where schemaname = 'public' and not rowsecurity"),
        [],
      );
      await tx.script("set local role stranger");
      for (const { name } of tables) {
        assert.deepEqual(await tx.query(`select * from ${name} limit 1`), [], `${name} can be read`);
      }
      throw undo;
    }),
    undo,
  );
  const [{ people }] = await db.query<{ people: number }>("select count(*)::int as people from users");
  assert.ok(people > 0);
});

const SETTINGS = ["VERCEL", "DATABASE_URL", "POSTGRES_URL", "NEXT_SERVER_ACTIONS_ENCRYPTION_KEY"] as const;

/** What `read` says in an environment with these settings and none of the others. */
function under<T>(settings: Partial<Record<(typeof SETTINGS)[number], string>>, read: () => T): T {
  const before = { ...process.env };
  try {
    for (const name of SETTINGS) delete process.env[name];
    Object.assign(process.env, settings);
    return read();
  } finally {
    for (const name of SETTINGS) delete process.env[name];
    Object.assign(process.env, before);
  }
}

test("the database address asks for the server's certificate to be checked", () => {
  const read = (DATABASE_URL: string) => under({ DATABASE_URL }, databaseUrl);
  const at = "postgresql://ada:secret@db.example.com/site";
  assert.equal(read(`${at}?sslmode=require`), `${at}?sslmode=verify-full`);
  assert.equal(read(`${at}?channel_binding=require&sslmode=require`), `${at}?channel_binding=require&sslmode=verify-full`);
  assert.equal(read(`${at}?sslmode=require&application_name=x`), `${at}?sslmode=verify-full&application_name=x`);
  for (const chosen of [`${at}?sslmode=disable`, `${at}?uselibpqcompat=true&sslmode=require`]) {
    assert.equal(read(chosen), chosen);
  }
  assert.equal(read("https://example.com/?sslmode=require"), null);
});

test("on the live site accounts wait for the database and for a key that lasts", () => {
  const live = { VERCEL: "1" };
  const DATABASE_URL = "postgresql://ada:secret@db.example.com/site";
  const NEXT_SERVER_ACTIONS_ENCRYPTION_KEY = "a key";
  assert.equal(under(live, accountsOpen), false);
  assert.equal(under({ ...live, NEXT_SERVER_ACTIONS_ENCRYPTION_KEY }, accountsOpen), false);
  assert.equal(under({ ...live, DATABASE_URL }, accountsOpen), false);
  assert.equal(under({ ...live, DATABASE_URL }, databaseUrl), null, "until then nothing is kept there either");
  assert.equal(under({ ...live, DATABASE_URL, NEXT_SERVER_ACTIONS_ENCRYPTION_KEY }, accountsOpen), true);
  // A connected store sets other addresses too. Taking DATABASE_URL away closes accounts all the same.
  assert.equal(
    under({ ...live, POSTGRES_URL: DATABASE_URL, NEXT_SERVER_ACTIONS_ENCRYPTION_KEY }, accountsOpen),
    false,
  );
  // A developer needs neither.
  assert.equal(under({}, accountsOpen), true);
});

test("a session is found by its token, and the token itself is never stored", async () => {
  const ada = await person(db, { name: "Ada Lovelace" });
  const { token } = await sessions.openSession(db, ada.id, full);
  const viewer = await sessions.readSession(db, token);
  assert.equal(viewer?.id, ada.id);
  assert.equal(viewer?.callName, "Ada");
  assert.equal(viewer?.role, "member");
  assert.equal(await sessions.readSession(db, `${token}x`), null);

  const stored = JSON.stringify(await db.query("select * from sessions"));
  assert.ok(!stored.includes(token));
  assert.ok(stored.includes(hash(token)));
});

test("a session ends after thirty days, after two idle weeks, and when signed out", async () => {
  const ada = await person(db);
  const old = await sessions.openSession(db, ada.id, full);
  await db.query("update sessions set expires_at = now() - interval '1 second' where token_hash = $1", [
    hash(old.token),
  ]);
  assert.equal(await sessions.readSession(db, old.token), null);

  const idle = await sessions.openSession(db, ada.id, full);
  await db.query("update sessions set last_seen_at = now() - interval '15 days' where token_hash = $1", [
    hash(idle.token),
  ]);
  assert.equal(await sessions.readSession(db, idle.token), null);

  const left = await sessions.openSession(db, ada.id, full);
  await sessions.endSession(db, left.token);
  assert.equal(await sessions.readSession(db, left.token), null);
});

test("signing out everywhere else keeps only this session, and only touches one account", async () => {
  const [ada, bob] = [await person(db), await person(db)];
  const here = await sessions.openSession(db, ada.id, full);
  await sessions.openSession(db, ada.id, full);
  const bobs = await sessions.openSession(db, bob.id, full);
  const viewer = await sessions.readSession(db, here.token);
  assert.ok(viewer);
  assert.equal((await sessions.listSessions(db, ada.id, viewer.sessionId)).length, 2);
  assert.equal(await sessions.endOtherSessions(db, ada.id, viewer.sessionId), 1);
  const left = await sessions.listSessions(db, ada.id, viewer.sessionId);
  assert.deepEqual(left.map((session) => session.current), [true]);
  assert.ok(await sessions.readSession(db, bobs.token));
});

test("a recovery code survives handwriting, and is kept only as a hash", async () => {
  const code = newRecoveryCode();
  assert.match(code, /^([0-9A-HJKMNP-TV-Z]{4}-){4}[0-9A-HJKMNP-TV-Z]{4}$/);
  assert.equal(normalizeRecoveryCode(` ${code.toLowerCase().replaceAll("-", " ")} `), code);
  assert.equal(normalizeRecoveryCode("O0IL-1111-2222-3333-4444"), "0011-1111-2222-3333-4444");
  for (const wrong of ["", "short", "UUUU-UUUU-UUUU-UUUU-UUUU", `${code}-AAAA`]) {
    assert.equal(normalizeRecoveryCode(wrong), null, wrong);
  }
  const ada = await person(db);
  const mine = await sessions.newRecovery(db, ada.id);
  const stored = JSON.stringify(await db.query("select * from recovery_codes"));
  assert.ok(!stored.includes(mine));
});

test("recovery spends the code, closes every session, and a new code replaces the old", async () => {
  const ada = await person(db);
  const first = await sessions.newRecovery(db, ada.id);
  const second = await sessions.newRecovery(db, ada.id);
  assert.equal(await sessions.findRecovery(db, first), null, "the old code is forgotten");
  assert.equal(await sessions.findRecovery(db, second), ada.id);

  const stolen = await sessions.openSession(db, ada.id, full);
  const recovering = await sessions.openSession(db, ada.id, { ...full, kind: "recovery" });
  assert.equal((await sessions.readSession(db, recovering.token))?.sessionKind, "recovery");
  assert.ok(recovering.expiresAt.getTime() < Date.now() + 21 * 60_000, "and it is short");

  await sessions.completeRecovery(db, ada.id);
  assert.equal(await sessions.findRecovery(db, second), null);
  assert.equal(await sessions.readSession(db, stolen.token), null);
  assert.equal(await sessions.readSession(db, recovering.token), null);
});

test("only the code that still opens the account can be marked as saved", async () => {
  const ada = await person(db);
  const first = await sessions.newRecovery(db, ada.id);
  const second = await sessions.newRecovery(db, ada.id);
  assert.equal(await sessions.markRecoverySaved(db, ada.id, first), false, "a newer one has replaced it");
  const saved = () => db.query("select 1 from recovery_codes where user_id = $1 and saved_at is not null", [ada.id]);
  assert.equal((await saved()).length, 0);
  assert.equal(await sessions.markRecoverySaved(db, ada.id, "not a code"), false);
  assert.equal(await sessions.markRecoverySaved(db, ada.id, second), true);
  assert.equal((await saved()).length, 1);
});

test("someone is called by a name, not by a title or an initial", () => {
  for (const [name, called] of [
    ["Ada Lovelace", "Ada"],
    ["Dr. Quinn Marlow", "Quinn"],
    ["Prof Mei Tanaka", "Mei"],
    ["J. Robert Hale", "Robert"],
    ["Cher", "Cher"],
    ["Dr.", "Dr."],
  ]) {
    assert.equal(calledBy(name), called);
  }
  assert.equal(calledBy("Marguerite Oyelaran", " Greta "), "Greta", "what they asked for comes first");
});

test("a new recovery code also ends a recovery begun with the old one", async () => {
  const ada = await person(db);
  await sessions.newRecovery(db, ada.id);
  const own = await sessions.openSession(db, ada.id, full);
  const thief = await sessions.openSession(db, ada.id, { ...full, kind: "recovery" });
  await sessions.newRecovery(db, ada.id);
  assert.equal(await sessions.readSession(db, thief.token), null);
  assert.ok(await sessions.readSession(db, own.token), "and leaves the person signed in");
});

test("attempts are counted per address, and the address is not stored", async () => {
  const results = [];
  for (let attempt = 0; attempt < 8; attempt += 1) {
    results.push(await allow(db, "consultation", "203.0.113.7"));
  }
  assert.deepEqual(results, [...Array(6).fill(true), false, false]);
  assert.equal(await allow(db, "consultation", "203.0.113.8"), true);
  assert.equal(await allow(db, "setup", "203.0.113.7"), true);
  assert.ok(!JSON.stringify(await db.query("select * from rate_limits")).includes("203.0.113"));

  await db.query("update rate_limits set window_start = window_start - interval '25 hours'");
  assert.equal(await allow(db, "consultation", "203.0.113.7"), true);
  assert.equal((await db.query("select 1 from rate_limits")).length, 1, "a day later they are gone");
});

test("a whole block of IPv6 addresses counts as the one home it belongs to", () => {
  assert.equal(network("2001:db8:12:34:5678:9abc:def0:1"), "2001:db8:12:34");
  assert.equal(network("2001:0db8:0012:0034::1"), "2001:db8:12:34");
  assert.equal(network("2001:db8::1"), "2001:db8:0:0");
  assert.equal(network("::1"), "0:0:0:0");
  assert.equal(network("::ffff:203.0.113.7"), "203.0.113.7");
  assert.equal(network(" 203.0.113.7 "), "203.0.113.7");
  assert.equal(network(""), "");
});

test("one inbox is written to once a day, however its address is spelled", async () => {
  const sent = (address: string) => allow(db, "acknowledgement", inboxOf(address));
  assert.equal(await sent("Noor.Haddad@gmail.com"), true);
  assert.equal(await sent("noorhaddad+one@gmail.com"), false);
  assert.equal(await sent("n.o.o.r.haddad@GoogleMail.com"), false);
  assert.equal(await sent("noor.haddad@example.com"), true, "elsewhere a dot is another inbox");
  assert.equal(await sent("noorhaddad@example.com"), true);
  assert.equal(await sent("noorhaddad+two@example.com"), false);
});

test("someone who reached a limit is told how long to wait", () => {
  assert.match(waitFor("ceremony"), /few minutes/);
  assert.match(waitFor("recovery"), /an hour/);
});

test("sweeping removes what has run out and nothing else", async () => {
  const ada = await person(db);
  const live = await sessions.openSession(db, ada.id, full);
  const dead = await sessions.openSession(db, ada.id, full);
  await db.query("update sessions set expires_at = now() - interval '1 day' where token_hash = $1", [
    hash(dead.token),
  ]);
  await sweep(db);
  assert.ok(await sessions.readSession(db, live.token));
  assert.equal(
    (await db.query("select 1 from sessions where token_hash = $1", [hash(dead.token)])).length,
    0,
  );
});

test("signing in only ever leads somewhere on this site", () => {
  for (const good of ["/portal", "/portal/letters", "/admin/members/0f9a", "/invite/aB_9-x", "/welcome"]) {
    assert.equal(safeNext(good), good);
  }
  // What a page has open comes along, so a colleague's link still opens it. Nothing else does.
  const open = "/admin/consultations?state=new&open=0f9a-11";
  assert.equal(safeNext(open), open);
  for (const query of ["next=https://example.net", "open=a%2F%2Fb", "open", "open=1&", "Open=1", "open=1?x=2", "open=1\nx=2"]) {
    assert.equal(safeNext(`/admin/messages?${query}`), "/admin/messages", query);
  }
  assert.equal(queryOf({ state: "new", open: undefined, twice: ["1", "2"] }), "state=new");
  for (const bad of [
    "https://example.net",
    "//example.net",
    "/portal//example.net",
    "/\\example.net",
    "https://example.net/portal?open=1",
    "/portal\n?open=1",
    "/portalx",
    "javascript:alert(1)",
    "",
    undefined,
    ["/portal"],
  ]) {
    assert.equal(safeNext(bad), null, String(bad));
  }
});

test("names cannot carry marks that turn their letters around", () => {
  assert.equal(line("Ada\u202e ecaL\u2069", 80), "Ada ecaL");
  assert.equal(paragraph("One\u200f\nTwo", 80), "One\nTwo");
  assert.equal(line("نسرین ستوده", 80), "نسرین ستوده");
});

test("an id has one spelling, so comparing two is always right", () => {
  assert.equal(isId("0f9a1b2c-0000-4000-8000-00000000abcd"), true);
  assert.equal(isId("0F9A1B2C-0000-4000-8000-00000000ABCD"), false);
  assert.equal(isId(["0f9a1b2c-0000-4000-8000-00000000abcd"]), false);
});

test("an address cannot carry more than an address, and a mail link says nothing else", () => {
  for (const real of ["ada@example.com", "o'neil+plan@example.co.uk", "r&d@example.com", "نسرین@example.ir", "a@xn--bcher-kva.example"]) {
    assert.equal(isEmail(real), true, real);
  }
  for (const bad of ["a@example.com?bcc=b@example.net", "a%0abcc@example.com", "a,b@example.com", "a;b@example.com", "a@b@example.com", "a@example", "a b@example.com", "a@.com", "@example.com"]) {
    assert.equal(isEmail(bad), false, bad);
  }
  assert.equal(mailto("ada@example.com"), "mailto:ada@example.com");
  assert.equal(mailto("r&d@example.com"), "mailto:r%26d@example.com");
  assert.equal(mailto("a?bcc=b@example.net"), "mailto:a%3Fbcc%3Db@example.net");
});

test("secrets are compared whole", () => {
  assert.equal(sameSecret("a long setup code", "a long setup code"), true);
  assert.equal(sameSecret("a long setup code", "a long setup cod"), false);
  assert.equal(sameSecret("", "a long setup code"), false);
});
