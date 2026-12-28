import { sendSignal, startAuthentication, startRegistration } from "@simplewebauthn/browser";
import {
  completeConfirm,
  completeNewPasskey,
  completeRecoveryPasskey,
  completeSignIn,
  completeSignUp,
  removePasskey as removeFromAccount,
  startConfirm,
  startNewPasskey,
  startRecoveryPasskey,
  startSignIn,
  startSignUp,
} from "@/server/actions/auth";
import { leaving } from "./load";
import type { PasskeyInfo, Result } from "./model";
import { asOwn, isOutdated } from "./opened";

/**
 * The browser half of passkeys: ask the server what to show, show the
 * device's own prompt, send back the answer. Components call these and get a
 * Result with a sentence they can show as it is.
 */

/** What to say when the device's prompt did not finish. Closing it is never a mistake. */
function explain(failure: unknown): Result<never> {
  const name = failure instanceof Error ? failure.name : "";
  const code =
    failure instanceof Error && "code" in failure && typeof failure.code === "string"
      ? failure.code
      : "";
  if (code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED" || name === "InvalidStateError") {
    return { ok: false, error: "This device already holds a passkey for your account." };
  }
  if (
    code === "ERROR_AUTHENTICATOR_MISSING_DISCOVERABLE_CREDENTIAL_SUPPORT" ||
    code === "ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT" ||
    name === "NotSupportedError" ||
    name === "ConstraintError"
  ) {
    return {
      ok: false,
      error: "This device cannot keep a passkey for this site. Try your phone or another device.",
    };
  }
  if (name === "NotAllowedError" || name === "AbortError") {
    return {
      ok: false,
      error: "The passkey prompt was closed before it finished. Try again when you are ready.",
    };
  }
  if (/not supported/i.test(failure instanceof Error ? failure.message : "")) {
    return {
      ok: false,
      error: "This browser does not support passkeys. Open the page in a current browser.",
    };
  }
  return { ok: false, error: "The passkey prompt did not finish. Please try again." };
}

/** What to say when an action gave no answer at all. `written`: there may be words on the page that a reload would lose. */
function noAnswer(failure: unknown, written = false): Result<never> {
  if (!isOutdated(failure)) {
    return { ok: false, error: "We could not reach the server. Check your connection and try again." };
  }
  return {
    ok: false,
    error: written
      ? "The site was updated while this page was open. Copy anything you have just written, then reload the page and try again."
      : "The site was updated while this page was open. Please reload the page and try again.",
  };
}

type Started<O> = Result<{ ceremony: string; options: O }>;

/**
 * What the next prompt needs, asked for as soon as one was closed.
 *
 * Safari before 17.4 shows a prompt only in direct answer to a press, with one
 * exception per page. Going to the server in between takes too long for it, so
 * after that exception it would refuse every press without showing anything.
 * With this at hand, the press after a refusal leads straight to the prompt.
 */
let prepared: { name: string; at: number; begun: Promise<Started<unknown>> } | null = null;

/** Less than the ten minutes the server keeps a ceremony for (src/server/core/passkeys.ts). */
const GOOD_FOR = 8 * 60_000;

/** What was prepared under this name, if it is still good. It can be used once. */
async function takePrepared<O>(name: string): Promise<Started<O> | null> {
  if (prepared?.name !== name) return null;
  const { at, begun } = prepared;
  prepared = null;
  if (Date.now() - at > GOOD_FOR) return null;
  const answer = await begun.catch(() => null);
  return answer?.ok ? (answer as Started<O>) : null;
}

/** `name` tells one kind of prompt from another. It includes whatever the server was told to make it. */
async function ceremony<O, R, T>(
  name: string,
  start: () => Promise<Started<O>>,
  prompt: (options: O) => Promise<R>,
  complete: (answer: { ceremony: string; response: R }) => Promise<Result<T>>,
): Promise<Result<T>> {
  try {
    const begun = (await takePrepared<O>(name)) ?? (await start());
    if (!begun.ok) return begun;
    let response: R;
    try {
      response = await prompt(begun.data.options);
    } catch (failure) {
      if (failure instanceof Error && failure.name === "NotAllowedError") {
        prepared = { name, at: Date.now(), begun: start() };
        prepared.begun.catch(() => {});
      }
      return explain(failure);
    }
    return await complete({ ceremony: begun.data.ceremony, response });
  } catch (failure) {
    return noAnswer(failure);
  }
}

/** Creates an account and its first passkey. Resolves with where to go next. */
export function signUp(person: { name: string; email: string }): Promise<Result<{ next: string }>> {
  return ceremony(
    `sign-up ${JSON.stringify(person)}`,
    () => startSignUp(person),
    (optionsJSON) => startRegistration({ optionsJSON }),
    leaving(completeSignUp),
  );
}

/** Signs in with whichever passkey the person chooses. No email address is asked for. */
export async function signIn(next?: string): Promise<Result<{ next: string }>> {
  let used = "";
  let domain = "";
  const result = await ceremony(
    "sign-in",
    startSignIn,
    async (optionsJSON) => {
      domain = optionsJSON.rpId ?? "";
      const response = await startAuthentication({ optionsJSON });
      used = response.id;
      return response;
    },
    leaving((answer) => completeSignIn({ ...answer, next })),
  );
  if (!result.ok && result.code === "unknown-passkey") {
    // Ask the browser to stop offering a passkey that no longer opens anything.
    await sendSignal({
      signalName: "unknownCredential",
      rpID: domain,
      credentialID: used,
    }).catch(() => {});
  }
  return result;
}

const CONFIRM = "confirm";

/** Asks for the passkey again, to prove it is still the same person. */
export function confirmItIsYou(): Promise<Result> {
  return ceremony(
    CONFIRM,
    startConfirm,
    (optionsJSON) => startAuthentication({ optionsJSON }),
    completeConfirm,
  );
}

/** What was waiting for proof when that prompt was closed. */
let unproven: unknown = null;

/**
 * Runs an action of the account this page was opened for, asking for the
 * passkey first when the server wants fresh proof.
 *
 * `place` stands for the button behind it, where `run` is a new function every
 * time. When the same one is pressed again after its prompt was closed, the
 * prompt comes first: the server has said that it wants proof (see `prepared`).
 */
export async function withConfirmation<T>(
  run: () => Promise<Result<T>>,
  place: unknown = run,
): Promise<Result<T>> {
  try {
    if (unproven !== place || prepared?.name !== CONFIRM) {
      const first = await asOwn(run);
      if (first.ok || first.code !== "verify-again") return first;
    }
    const confirmed = await asOwn(confirmItIsYou);
    unproven = confirmed.ok ? null : place;
    return confirmed.ok ? await asOwn(run) : confirmed;
  } catch (failure) {
    return noAnswer(failure, true);
  }
}

/** Adds another passkey to the signed-in account. */
export function addPasskey(): Promise<Result> {
  return withConfirmation(
    () =>
      ceremony(
        "add",
        startNewPasskey,
        (optionsJSON) => startRegistration({ optionsJSON }),
        completeNewPasskey,
      ),
    addPasskey,
  );
}

/** Removes a passkey from the account, and asks the browser to forget its copy too. */
export async function removePasskey(id: string): Promise<Result> {
  const result = await withConfirmation(() => removeFromAccount(id), removePasskey);
  if (!result.ok) return result;
  await sendSignal({ signalName: "allAcceptedCredentials", ...result.data }).catch(() => {});
  return { ok: true, data: null };
}

/**
 * The last step of recovery: a new passkey, the new recovery code that
 * replaces the used one, and the passkeys from before, which still count.
 */
export function recoverWithNewPasskey(): Promise<Result<{ code: string; older: PasskeyInfo[] }>> {
  return ceremony(
    "recover",
    startRecoveryPasskey,
    (optionsJSON) => startRegistration({ optionsJSON }),
    completeRecoveryPasskey,
  );
}
