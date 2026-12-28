import { startTransition } from "react";

/** How long a page waits for the next one when nothing says that the loading was stopped. Safari never says so. */
const PATIENCE = 20_000;

/**
 * Goes to a page by loading it afresh. Used when someone signs in or out:
 * the router keeps pages it has already shown in memory, and what one person
 * saw must not be there for the next.
 *
 * This page stays as it is until the other one is there. The answer that sends
 * someone on mostly brings this page drawn anew as well, which would show
 * whoever has just signed out how to sign in. Safari also drops the rest of an
 * answer once another page is loading, and half a page is an error. React
 * holds back what an action brought until its transition is over, so this
 * keeps one open for as long as the loading takes. The action has to run in a
 * transition too: useAction() sees to that, and leaving() does elsewhere.
 */
export function loadAfresh(path: string): void {
  // Pressing Back can bring this page back exactly as it was left, for someone who may be signed out by now.
  window.addEventListener("pageshow", ({ persisted }) => persisted && window.location.reload());
  startTransition(
    () =>
      new Promise<void>((over) => {
        loadAndTell(path, over);
        window.setTimeout(over, PATIENCE);
      }),
  );
}

/** The same after signing out or closing the account. What this tab kept of anyone's words goes too. */
export function leaveFor(path: string): void {
  try {
    sessionStorage.clear();
  } catch {
    // This browser keeps nothing for the site, so nothing is left behind.
  }
  loadAfresh(path);
}

/** Makes an action one that loadAfresh() can follow. Not needed for what useAction() runs. */
export function leaving<Args extends unknown[], T>(
  action: (...args: Args) => Promise<T>,
): (...args: Args) => Promise<T> {
  return (...args) =>
    new Promise((resolve, reject) => {
      startTransition(async () => {
        await action(...args).then(resolve, reject);
        // Whoever asked goes on from here, and the transition has to be open still when they do.
        await new Promise((told) => setTimeout(told));
      });
    });
}

/**
 * Only the loading, for a page that holds still by itself until the other one
 * is there. `over` is called when it need not any more: when the loading is
 * stopped, as far as the browser tells (Safari does not), and when the page
 * goes. The browser keeps it as it is then, and may bring it back. Whoever
 * goes on here instead ends the loading with what this returns, or it would
 * take them away again.
 */
export function loadAndTell(path: string, over: () => void): () => void {
  // TypeScript does not know the Navigation API yet.
  const { navigation } = window as { navigation?: EventTarget };
  const waiting = new AbortController();
  const { signal } = waiting;

  function done() {
    waiting.abort();
    over();
  }

  navigation?.addEventListener("navigateerror", done, { signal });
  window.addEventListener("pagehide", done, { signal });
  window.location.assign(path);
  return () => {
    if (signal.aborted) return;
    waiting.abort();
    window.stop();
  };
}
