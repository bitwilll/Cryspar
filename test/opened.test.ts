import assert from "node:assert/strict";
import { test } from "node:test";
import type { Result } from "@/lib/account/model";
import { asOwn, isSomeoneElse, openFor, pageAccount } from "@/lib/account/opened";

const ADA = "a".repeat(16);
const EVE = "e".repeat(16);

/** What the browser would hold for the site. */
const browser = { cookie: "" };
Object.assign(globalThis, { document: browser });

test("a page changes only the account it was opened for", async () => {
  let saved = 0;
  const save = async (): Promise<Result> => {
    saved += 1;
    return { ok: true, data: null };
  };

  // A page that belongs to nobody, such as the tour, asks nothing.
  browser.cookie = `theme=calm; cryspar_signed_in=${EVE}`;
  assert.equal((await asOwn(save)).ok, true);

  browser.cookie = `cryspar_signed_in=${ADA}; theme=calm`;
  openFor(ADA);
  assert.equal(pageAccount(), ADA);
  assert.equal((await asOwn(save)).ok, true);

  // Eve signs in, in another tab.
  browser.cookie = `theme=calm; cryspar_signed_in=${EVE}`;
  openFor(EVE);
  assert.equal(isSomeoneElse(), true);
  const refused = await asOwn(save);
  assert.equal(refused.ok, false);
  assert.equal(!refused.ok && refused.code, "signed-out");
  assert.equal(pageAccount(), ADA, "the page is still Ada's");

  // Nobody is signed in: the server says so itself.
  browser.cookie = "theme=calm";
  assert.equal((await asOwn(save)).ok, true);
  // Ada is back.
  browser.cookie = `cryspar_signed_in=${ADA}`;
  assert.equal((await asOwn(save)).ok, true);
  assert.equal(saved, 4);
});
