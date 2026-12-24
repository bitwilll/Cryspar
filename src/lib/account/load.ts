/**
 * Goes to a page by loading it afresh. Used when someone signs in or out:
 * the router keeps pages it has already shown in memory, and what one person
 * saw must not be there for the next.
 */
export function loadAfresh(path: string): void {
  window.location.assign(path);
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
