/** The session cookie. Over https its name starts with __Host-, see src/server/viewer.ts. */
export const SESSION_COOKIE = "cryspar_session";

/**
 * Set beside the session cookie, and readable. The public pages, which are
 * prerendered and shared by everyone, see from it that they can offer "My
 * portal" instead of "Sign in", and an open page of the portal sees whether
 * another account has signed in since (src/lib/account/opened.ts). It says
 * nothing about anyone and opens nothing.
 */
export const SIGNED_IN_HINT = "cryspar_signed_in";

const INSIDE = /^\/(portal|admin|welcome|invite|recover|consultation|confirm)(\/[A-Za-z0-9_\-/]*)?$/;
/** What a page shows or has open: ids and states, and nothing else. */
const OPEN = /^[a-z]+=[A-Za-z0-9-]+(&[a-z]+=[A-Za-z0-9-]+)*$/;

/** Where to go after signing in. Only places on this site, whatever the address says. */
export function safeNext(value: string | string[] | undefined | null): string | null {
  if (typeof value !== "string") return null;
  const [place, ...query] = value.split("?");
  if (!INSIDE.test(place) || place.includes("//")) return null;
  return OPEN.test(query.join("?")) ? value : place;
}

/** The query a page was asked for with, as it stands in the address. */
export function queryOf(asked: Record<string, string | string[] | undefined>): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(asked)) {
    if (typeof value === "string") query.set(name, value);
  }
  return query.toString();
}
