import type { Result } from "./model";
import { SIGNED_IN_HINT } from "./routes";

/**
 * Whose page this is. A page left open in one tab belongs to the account it
 * was opened for, but whatever it saves arrives under the account that is
 * signed in to the browser at that moment. So before each change the page
 * looks whether that is still the same one.
 *
 * This prevents mix-ups at a shared computer and nothing more. What an
 * account may do is decided on the server (src/server/actions/run.ts).
 */

/** Signing in and out always loads a new page, so this is set once and never has to change. */
let own: string | null = null;

/** `account` is the tag from accountTag() in src/server/viewer.ts. */
export function openFor(account: string): void {
  own ??= account;
}

/** The tag that stands beside the session cookie. */
function signedIn(): string | null {
  const found = document.cookie.split("; ").find((cookie) => cookie.startsWith(`${SIGNED_IN_HINT}=`));
  const tag = found?.slice(SIGNED_IN_HINT.length + 1) ?? "";
  return /^[0-9a-f]{16}$/.test(tag) ? tag : null;
}

/** Whose page this is, to keep something in this tab under. */
export function pageAccount(): string {
  return own ?? signedIn() ?? "";
}

/** Whether another account has signed in to this browser since the page was opened. */
export function isSomeoneElse(): boolean {
  const now = signedIn();
  return own !== null && now !== null && now !== own;
}

const SOMEONE_ELSE: Result<never> = {
  ok: false,
  error:
    "Another account is signed in to this browser now, so nothing was saved. Sign out of it, and in again with yours, to carry on.",
  code: "signed-out",
};

/**
 * Whether an action failed because the page is older than the site: it stayed
 * open while a new version went live, which no longer knows the action. Then
 * trying again never helps, and only reloading the page does.
 *
 * This goes by the name of Next's error. Its own check for it,
 * unstable_isUnrecognizedActionError, throws where the tests run.
 */
export function isOutdated(failure: unknown): boolean {
  return failure instanceof Error && failure.name === "UnrecognizedActionError";
}

/** Runs an action, unless it would arrive under another account than the page's own. */
export async function asOwn<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
  return isSomeoneElse() ? SOMEONE_ELSE : run();
}
