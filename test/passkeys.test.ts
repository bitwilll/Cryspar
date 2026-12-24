import assert from "node:assert/strict";
import { before, test } from "node:test";
import { LIMITS } from "@/lib/account/model";
import type { Database } from "@/server/core/database";
import * as passkeys from "@/server/core/passkeys";
import { openSession, readSession } from "@/server/core/sessions";
import { Device } from "./support/authenticator";
import { freshDatabase, site } from "./support/setup";

let db: Database;
before(async () => {
  db = await freshDatabase();
});

async function count(table: string): Promise<number> {
  const [row] = await db.query<{ count: number }>(`select count(*)::int as count from ${table}`);
  return row.count;
}

async function signUp(name = "Ada Example") {
  const device = new Device(site);
  const begun = await passkeys.beginSignUp(db, site, { name, email: "ada@example.com" });
  const account = await passkeys.finishSignUp(
    db,
    site,
    begun.token,
    device.create(begun.options),
    "Safari on iPhone",
  );
  return { device, ...account };
}

async function add(userId: string) {
  const device = new Device(site);
  const begun = await passkeys.beginAdd(db, site, userId);
  const { passkeyId } = await passkeys.finishAdd(
    db,
    site,
    userId,
    begun.token,
    device.create(begun.options),
    "Chrome on Mac",
  );
  return { device, passkeyId };
}

test("signing up makes one account with one passkey, and the prompt works once", async () => {
  const users = await count("users");
  const device = new Device(site);
  const begun = await passkeys.beginSignUp(db, site, { name: "Ada", email: "ada@example.com" });
  assert.equal(await count("users"), users, "nothing is created before the passkey is");
  assert.equal(begun.options.authenticatorSelection?.residentKey, "required");
  assert.equal(begun.options.authenticatorSelection?.userVerification, "required");

  const response = device.create(begun.options);
  const { userId, passkeyId } = await passkeys.finishSignUp(db, site, begun.token, response, "Mac");
  assert.equal(await count("users"), users + 1);
  const [listed] = await passkeys.listPasskeys(db, userId, passkeyId);
  assert.equal(listed.current, true);
  assert.equal(listed.synced, true);
  assert.equal(listed.label, "Mac");

  await assert.rejects(passkeys.finishSignUp(db, site, begun.token, response, "Mac"), /too long/);
  assert.equal(await count("users"), users + 1);
});

test("an account that may not be made is not made, and only a checked passkey is counted", async () => {
  const users = await count("users");
  const refuse = () => Promise.reject(new Error("too many"));
  const device = new Device(site);
  const first = await passkeys.beginSignUp(db, site, { name: "Ada", email: "ada@example.com" });
  await assert.rejects(
    passkeys.finishSignUp(db, site, first.token, device.create(first.options, { verified: false }), "", refuse),
    /could not be checked/,
    "a bad answer never reaches the count",
  );
  const second = await passkeys.beginSignUp(db, site, { name: "Ada", email: "ada@example.com" });
  await assert.rejects(
    passkeys.finishSignUp(db, site, second.token, device.create(second.options), "", refuse),
    /too many/,
  );
  assert.equal(await count("users"), users);
});

test("an answer far longer than any real one is refused before it is read", async () => {
  const begun = await passkeys.beginSignUp(db, site, { name: "Ada", email: "ada@example.com" });
  const response = new Device(site).create(begun.options);
  assert.ok(response.response.attestationObject.length < 1000, "a real one is short");
  // Arrays inside arrays, which take minutes to unpack.
  response.response.attestationObject = Buffer.alloc(700_000, 0x81).toString("base64url");
  const before = performance.now();
  await assert.rejects(passkeys.finishSignUp(db, site, begun.token, response, ""), /could not be checked/);
  assert.ok(performance.now() - before < 5_000);
});

test("signing in finds the account from the passkey alone", async () => {
  const { device, userId, passkeyId } = await signUp();
  const begun = await passkeys.beginSignIn(db, site);
  assert.equal(begun.options.allowCredentials?.length ?? 0, 0, "no hint of who has an account");
  const answer = device.get(begun.options);
  assert.deepEqual(await passkeys.finishSignIn(db, site, begun.token, answer), { userId, passkeyId });
  await assert.rejects(passkeys.finishSignIn(db, site, begun.token, answer), /too long/, "no replay");
});

test("an answer is refused when anything about it is wrong", async () => {
  const { device } = await signUp();
  const other = new Device(site);
  const cases: Array<[string, Parameters<Device["get"]>[1], Device]> = [
    ["another site's address", { origin: "https://cryspar.com.example.net" }, device],
    ["another site's domain", { rpId: "example.net" }, device],
    ["no face, finger or PIN", { verified: false }, device],
    ["someone else's key", { as: device }, other],
  ];
  for (const [what, wrong, signer] of cases) {
    const begun = await passkeys.beginSignIn(db, site);
    await assert.rejects(
      passkeys.finishSignIn(db, site, begun.token, signer.get(begun.options, wrong)),
      /could not be checked/,
      what,
    );
  }
  // The answer to one prompt does not fit another.
  const first = await passkeys.beginSignIn(db, site);
  const second = await passkeys.beginSignIn(db, site);
  await assert.rejects(
    passkeys.finishSignIn(db, site, second.token, device.get(first.options)),
    /could not be checked/,
  );
});

test("signing up is refused from another site or without a face, finger or PIN", async () => {
  const users = await count("users");
  for (const wrong of [{ origin: "https://example.net" }, { rpId: "example.net" }, { verified: false }]) {
    const begun = await passkeys.beginSignUp(db, site, { name: "Eve", email: "eve@example.com" });
    const response = new Device(site).create(begun.options, wrong);
    await assert.rejects(
      passkeys.finishSignUp(db, site, begun.token, response, "Mac"),
      /could not be checked/,
    );
  }
  assert.equal(await count("users"), users);
});

test("a copied passkey is caught by its counter", async () => {
  const { device } = await signUp();
  const first = await passkeys.beginSignIn(db, site);
  await passkeys.finishSignIn(db, site, first.token, device.get(first.options, { counter: 40 }));
  const second = await passkeys.beginSignIn(db, site);
  await assert.rejects(
    passkeys.finishSignIn(db, site, second.token, device.get(second.options, { counter: 12 })),
    /could not be checked/,
  );
});

test("a passkey no account knows is reported as such, so the browser can forget it", async () => {
  const begun = await passkeys.beginSignIn(db, site);
  await assert.rejects(
    passkeys.finishSignIn(db, site, begun.token, new Device(site).get(begun.options)),
    (failure: unknown) => failure instanceof passkeys.PasskeyError && failure.unknownPasskey,
  );
});

test("a prompt runs out, and serves only the purpose and the person it was made for", async () => {
  const ada = await signUp("Ada");
  const bob = await signUp("Bob");

  const old = await passkeys.beginSignIn(db, site);
  await db.query("update ceremonies set expires_at = now() - interval '1 second'");
  await assert.rejects(
    passkeys.finishSignIn(db, site, old.token, ada.device.get(old.options)),
    /too long/,
  );

  const signIn = await passkeys.beginSignIn(db, site);
  await assert.rejects(
    passkeys.finishConfirm(db, site, ada.userId, signIn.token, ada.device.get(signIn.options)),
    /too long/,
    "a sign-in prompt cannot confirm",
  );

  const confirm = await passkeys.beginConfirm(db, site, ada.userId);
  await assert.rejects(
    passkeys.finishConfirm(db, site, bob.userId, confirm.token, bob.device.get(confirm.options)),
    /too long/,
    "Ada's prompt is not Bob's",
  );
  const again = await passkeys.beginConfirm(db, site, ada.userId);
  await assert.rejects(
    passkeys.finishConfirm(db, site, ada.userId, again.token, bob.device.get(again.options)),
    /different account/,
    "Bob's passkey cannot answer for Ada",
  );
  const mine = await passkeys.beginConfirm(db, site, ada.userId);
  await passkeys.finishConfirm(db, site, ada.userId, mine.token, ada.device.get(mine.options));
});

test("a second passkey opens the same account, and cannot be added twice", async () => {
  const { userId, device } = await signUp();
  const second = await add(userId);
  const begun = await passkeys.beginSignIn(db, site);
  const signedIn = await passkeys.finishSignIn(db, site, begun.token, second.device.get(begun.options));
  assert.equal(signedIn.userId, userId);

  const again = await passkeys.beginAdd(db, site, userId);
  assert.equal(again.options.excludeCredentials?.length, 2);
  await assert.rejects(
    passkeys.finishAdd(db, site, userId, again.token, device.create(again.options), "Mac"),
    /already in use/,
  );
});

test("a full list of passkeys never keeps out someone who is recovering", async () => {
  const { userId } = await signUp();
  for (let held = 1; held < LIMITS.passkeys; held += 1) await add(userId);
  await assert.rejects(passkeys.beginAdd(db, site, userId), /no longer use/);

  const begun = await passkeys.beginAdd(db, site, userId, { recovering: true });
  const device = new Device(site);
  await passkeys.finishAdd(db, site, userId, begun.token, device.create(begun.options), "New phone");
  const signIn = await passkeys.beginSignIn(db, site);
  const back = await passkeys.finishSignIn(db, site, signIn.token, device.get(signIn.options));
  assert.equal(back.userId, userId);
});

test("a prompt nobody answered is cleared when the next one opens", async () => {
  await passkeys.beginSignUp(db, site, { name: "Never Finished", email: "never@example.com" });
  await db.query("update ceremonies set expires_at = now() - interval '1 second'");
  await passkeys.beginSignIn(db, site);
  assert.ok(!JSON.stringify(await db.query("select * from ceremonies")).includes("Never Finished"));
});

test("removing a passkey ends its sessions, and nobody can lock themself out", async () => {
  const ada = await signUp("Ada");
  const bob = await signUp("Bob");
  assert.equal(await passkeys.removePasskey(db, ada.userId, ada.passkeyId, null), "last");

  const second = await add(ada.userId);
  const session = await openSession(db, ada.userId, {
    kind: "full",
    passkeyId: second.passkeyId,
    agent: "Chrome on Mac",
  });
  assert.ok(await readSession(db, session.token));

  assert.equal(
    await passkeys.removePasskey(db, bob.userId, second.passkeyId, bob.passkeyId),
    "not-found",
    "someone else's passkey",
  );
  assert.equal(
    await passkeys.removePasskey(db, ada.userId, second.passkeyId, second.passkeyId),
    "in-use",
  );
  assert.equal(
    await passkeys.removePasskey(db, ada.userId, second.passkeyId, ada.passkeyId),
    "removed",
  );
  assert.equal(await readSession(db, session.token), null, "its session is over");
  assert.equal((await passkeys.acceptedPasskeys(db, ada.userId)).allAcceptedCredentialIDs.length, 1);
  assert.equal(await passkeys.renamePasskey(db, bob.userId, ada.passkeyId, "Mine now"), false);
});
