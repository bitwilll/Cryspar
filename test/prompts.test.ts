import assert from "node:assert/strict";
import * as nodeModule from "node:module";
import { beforeEach, mock, test } from "node:test";
import type { Result } from "@/lib/account/model";

/*
 * The browser half of passkeys (src/lib/account/passkey.ts) with a device and
 * a server that do as they are told here.
 */

type Fake = (...args: unknown[]) => Promise<unknown>;

const NAMES = {
  react: ["startTransition"],
  "@simplewebauthn/browser": ["sendSignal", "startAuthentication", "startRegistration"],
  "@/server/actions/auth": [
    "completeConfirm",
    "completeNewPasskey",
    "completeRecoveryPasskey",
    "completeSignIn",
    "completeSignUp",
    "removePasskey",
    "startConfirm",
    "startNewPasskey",
    "startRecoveryPasskey",
    "startSignIn",
    "startSignUp",
  ],
};

const fakes: Record<string, Fake> = {};
Object.assign(globalThis, { fakes, document: { cookie: "" } });

/** Node has had this since 22.15; the types installed here do not know it yet. */
type Loaded = { format: string; source?: string; url?: string; shortCircuit?: boolean };
type Step = (name: string, context: object, next: (name: string, context: object) => Loaded) => Loaded;
const { registerHooks } = nodeModule as unknown as {
  registerHooks: (hooks: { resolve: Step; load: Step }) => void;
};

registerHooks({
  resolve(specifier, context, next) {
    if (!(specifier in NAMES)) return next(specifier, context);
    return { url: `fake:${specifier}`, format: "module", shortCircuit: true };
  },
  load(url, context, next) {
    if (!url.startsWith("fake:")) return next(url, context);
    const names = NAMES[url.slice(5) as keyof typeof NAMES];
    const source = names
      .map((name) => `export const ${name} = (...args) => globalThis.fakes.${name}(...args);`)
      .join("\n");
    return { format: "module", source, shortCircuit: true };
  },
});

const { signIn, signUp, withConfirmation } = await import("@/lib/account/passkey");

/** Everything that was asked of the server and the device, in order. */
let asked: string[] = [];
/** What the person does with the next prompts: true accepts, false closes. */
let accepts: boolean[] = [];
let ceremonies = 0;

const closed = () => Object.assign(new Error("closed"), { name: "NotAllowedError" });
const later = () => new Promise((done) => setTimeout(done, 5));

async function start(name: string): Promise<Result<{ ceremony: string; options: object }>> {
  asked.push(name);
  ceremonies += 1;
  const ceremony = `${name} ${ceremonies}`;
  await later();
  return { ok: true, data: { ceremony, options: { ceremony } } };
}

function show(input: unknown): Promise<unknown> {
  const { optionsJSON } = input as { optionsJSON: { ceremony: string } };
  asked.push(`prompt for ${optionsJSON.ceremony}`);
  return accepts.shift() ? Promise.resolve({ id: "key" }) : Promise.reject(closed());
}

beforeEach(() => {
  asked = [];
  accepts = [];
  ceremonies = 0;
  fakes.startTransition = async (run) => void (run as Fake)();
  fakes.startAuthentication = show;
  fakes.startRegistration = show;
  fakes.startSignIn = () => start("sign-in");
  fakes.startSignUp = (person) => start((person as { email: string }).email);
  fakes.startConfirm = () => start("confirm");
  fakes.completeSignIn = async () => ({ ok: true, data: { next: "/portal" } });
  fakes.completeSignUp = async () => ({ ok: true, data: { next: "/welcome" } });
  fakes.completeConfirm = async () => ({ ok: true, data: null });
});

/** What happens before the browser would forget the press: nothing may be waited for but answers already here. */
async function atOnce(press: () => Promise<unknown>): Promise<string[]> {
  asked = [];
  const pressed = press();
  await new Promise((done) => setImmediate(done));
  const seen = [...asked];
  await pressed;
  return seen;
}

test("after a prompt was closed, the next press leads straight to the next one", async () => {
  const first = await signIn();
  assert.equal(first.ok, false);
  assert.match(!first.ok ? first.error : "", /closed before it finished/);
  await later();
  assert.deepEqual(asked, ["sign-in", "prompt for sign-in 1", "sign-in"]);

  accepts = [false];
  assert.deepEqual(await atOnce(() => signIn()), ["prompt for sign-in 2", "sign-in"]);
  await later();

  accepts = [true];
  assert.deepEqual(await atOnce(() => signIn()), ["prompt for sign-in 3"]);

  // It worked, so nothing is kept for another time.
  accepts = [true];
  assert.deepEqual(await atOnce(() => signIn()), ["sign-in"]);
});

test("what was prepared for one address is never used for another", async () => {
  await signUp({ name: "Ada", email: "ada@example.com" });
  await later();
  accepts = [true];
  asked = [];
  await signUp({ name: "Ada", email: "ada@example.org" });
  assert.deepEqual(asked, ["ada@example.org", "prompt for ada@example.org 3"]);
});

test("a prompt that could not be prepared, or too long ago, is asked for again", async () => {
  await signIn();
  await later();
  mock.timers.enable({ apis: ["Date"], now: Date.now() + 9 * 60_000 });
  accepts = [true];
  assert.deepEqual(await atOnce(() => signIn()), ["sign-in"]);
  mock.timers.reset();

  let tries = 0;
  fakes.startSignIn = async () => {
    tries += 1;
    if (tries === 2) throw new Error("offline");
    return start("sign-in");
  };
  await signIn();
  await later();
  accepts = [true];
  assert.equal((await signIn()).ok, true);
  assert.equal(tries, 3);
});

test("whoever signs in or up goes on to their page before the transition is over", async () => {
  let open = 0;
  fakes.startTransition = async (run) => {
    open += 1;
    await (run as Fake)();
    open -= 1;
  };
  for (const enter of [() => signIn(), () => signUp({ name: "Ada", email: "ada@example.com" })]) {
    accepts = [true];
    assert.equal((await enter()).ok, true);
    assert.equal(open, 1, "loadAfresh() can keep it open");
    await later();
    assert.equal(open, 0, "it ends when nobody does");
  }
});

test("the same button asks for the proof first, once the server has said it wants it", async () => {
  let proven = false;
  let ran = 0;
  fakes.completeConfirm = async () => {
    proven = true;
    return { ok: true, data: null };
  };
  const run = async (): Promise<Result> => {
    asked.push("run");
    if (!proven) return { ok: false, error: "Is it you?", code: "verify-again" };
    ran += 1;
    return { ok: true, data: null };
  };

  assert.equal((await withConfirmation(() => run(), "delete")).ok, false);
  await later();
  assert.deepEqual(asked, ["run", "confirm", "prompt for confirm 1", "confirm"]);

  // Another button is not held up by it.
  proven = true;
  assert.deepEqual(await atOnce(() => withConfirmation(() => run(), "rename")), ["run"]);
  proven = false;

  accepts = [true];
  assert.deepEqual(await atOnce(() => withConfirmation(() => run(), "delete")), [
    "prompt for confirm 2",
    "run",
  ]);
  assert.equal(ran, 2);
});

test("a page older than the site is told to reload, and any other silence is the connection", async () => {
  // What Next throws when the server does not know the action.
  const old = Object.assign(new Error("not found on the server"), { name: "UnrecognizedActionError" });
  const said = async (failure: Error) => {
    const silent = () => Promise.reject(failure);
    fakes.startSignIn = silent;
    return [await signIn(), await withConfirmation<null>(silent)].map((result) => (result.ok ? "" : result.error));
  };

  for (const words of await said(old)) assert.match(words, /^The site was updated .* reload the page/);
  for (const words of await said(new TypeError("Failed to fetch"))) assert.match(words, /Check your connection/);
});
