/**
 * Goes to a page by loading it afresh. Used when someone signs in or out:
 * the router keeps pages it has already shown in memory, and what one person
 * saw must not be there for the next.
 */
export function loadAfresh(path: string): void {
  window.location.assign(path);
}

/** What the browser tells about a page that is asked for. TypeScript does not know the Navigation API yet. */
type Asked = Event & { navigationType: string; destination: { url: string } };

/**
 * The same from a page that holds still until the other one is there. `over`
 * is called when it need not any more: when the loading is stopped, as far as
 * the browser tells (Safari does not), and when the page goes. The browser
 * keeps it as it is then, and may bring it back. Whoever goes on here instead
 * ends the loading with what this returns, or it would take them away again.
 */
export function loadAndTell(path: string, over: () => void): () => void {
  const { navigation } = window as { navigation?: EventTarget };
  const waiting = new AbortController();
  const { signal } = waiting;

  function done() {
    waiting.abort();
    over();
  }

  /**
   * The router writes the address of this page once more after the answer to an
   * action. Chrome says then that the loading is over, although it goes on, and
   * it would tell of no stop from then on. So the page is asked for again.
   */
  function ended() {
    let isSame = false;
    const look = (event: Event) => {
      const { navigationType, destination } = event as Asked;
      isSame = navigationType === "replace" && destination.url === window.location.href;
    };
    navigation?.addEventListener("navigate", look, { once: true, signal });
    window.setTimeout(() => {
      navigation?.removeEventListener("navigate", look);
      if (signal.aborted) return;
      if (isSame) window.location.assign(path);
      else done();
    });
  }

  navigation?.addEventListener("navigateerror", ended, { signal });
  window.addEventListener("pagehide", done, { signal });
  window.location.assign(path);
  return () => {
    if (signal.aborted) return;
    waiting.abort();
    window.stop();
  };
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
