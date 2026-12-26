import "server-only";
import { consultationEnabled } from "@/lib/consultation";
import { siteUrl } from "@/lib/site";

/**
 * Settings for accounts, read from the environment in one place.
 *
 * DATABASE_URL       A Postgres connection string. Without it, accounts are
 *                    closed on Vercel, and on a developer's machine an
 *                    embedded Postgres in .data/ is used instead.
 * NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
 *                    Next.js reads it itself. On Vercel accounts wait for it
 *                    too, and the database is left alone until then: without
 *                    it, a page that is open during a deployment cannot save.
 * ADMIN_SETUP_CODE   Lets the first owner open the admin portal, once. Use a
 *                    long random value and remove it afterwards.
 */

const onVercel = () => Boolean(process.env.VERCEL);

/** The database's address, or null when this deployment uses none. */
export function databaseUrl(): string | null {
  if (onVercel() && !process.env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY) return null;
  const value = (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();
  if (!/^postgres(ql)?:\/\//.test(value)) return null;
  // Hosts write sslmode=require. pg still checks the server's certificate then, and has announced
  // that its next major version will not: ask for the check by name. An address that asks for
  // libpq's reading of it means what it says.
  if (/[?&]uselibpqcompat=true(?=&|$)/.test(value)) return value;
  return value.replace(/([?&]sslmode=)require(?=&|$)/, "$1verify-full");
}

/** True when people can create accounts on this deployment. Reads only the environment. */
export function accountsOpen(): boolean {
  return databaseUrl() !== null || !onVercel();
}

/** True when a consultation request has somewhere to go: an inbox, a webhook or the admin portal. */
export function consultationOpen(): boolean {
  return consultationEnabled() || accountsOpen();
}

/** A code shorter than this could be guessed, so it counts as not set. */
const SETUP_CODE_LENGTH = 16;

export function adminSetupCode(): string | null {
  const value = (process.env.ADMIN_SETUP_CODE ?? "").trim();
  return value.length >= SETUP_CODE_LENGTH ? value : null;
}

/** Where passkeys are used: the domain they belong to and the address the browser reports. */
export type AuthSite = { name: string; id: string; origin: string };

/**
 * On Vercel the address is the one in src/lib/site.ts, or the preview's own,
 * never what a request claims. On a developer's machine any localhost port is
 * accepted.
 */
export function authSite(host: string | null): AuthSite {
  let origin = new URL(siteUrl).origin;
  if (process.env.VERCEL_ENV === "preview") {
    const preview = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
    if (preview) origin = `https://${preview}`;
  } else if (!onVercel() && host && /^localhost(:\d+)?$/.test(host)) {
    origin = `http://${host}`;
  }
  return { name: "Cryspar", id: new URL(origin).hostname, origin };
}

/** Cookies are marked Secure everywhere except on plain-http localhost. */
export function secureCookies(): boolean {
  return onVercel() || siteUrl.startsWith("https://");
}
