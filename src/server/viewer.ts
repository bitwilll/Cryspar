import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import type { Role } from "@/lib/account/model";
import { SESSION_COOKIE, SIGNED_IN_HINT } from "@/lib/account/routes";
import type { Database } from "./core/database";
import { network } from "./core/limits";
import { hash } from "./core/secrets";
import {
  endSession,
  openSession,
  readSession,
  SESSION_DAYS,
  type SessionViewer,
} from "./core/sessions";
import { database } from "./database";
import { describe } from "./delivery";
import { type AuthSite, authSite, secureCookies } from "./env";

/**
 * Who is looking. Every page and every action that touches an account starts
 * here: the id used in queries always comes from this session, never from the
 * request.
 */

/** The __Host- prefix makes the browser refuse the cookie unless it is Secure and for this host alone. */
const COOKIE = secureCookies() ? `__Host-${SESSION_COOKIE}` : SESSION_COOKIE;

export type { SessionViewer };
export type Signed = { db: Database; viewer: SessionViewer };

/** The signed-in person, or null. Read once per request, however often it is asked for. */
export const getViewer = cache(async (): Promise<SessionViewer | null> => {
  // Only ever worked out for a real visit, never prepared ahead of one.
  await connection();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await database();
  return db ? readSession(db, token) : null;
});

/** True when the person proved it was them with a passkey within the last `minutes`. */
export function verifiedWithin(viewer: SessionViewer, minutes: number): boolean {
  return Date.now() - new Date(viewer.verifiedAt).getTime() < minutes * 60_000;
}

/** How long an unlocked admin portal stays open before it asks for the passkey again. */
export const TEAM_MINUTES = 12 * 60;
/** How recent the proof must be for changes that could lock someone out. */
export const SENSITIVE_MINUTES = 10;

/** For member pages. Sends anyone else where they need to go. */
export async function requireMember(from = "/portal"): Promise<Signed> {
  const viewer = await getViewer();
  const db = viewer ? await database() : null;
  if (!viewer || !db) redirect(`/sign-in?next=${encodeURIComponent(from)}`);
  if (viewer.sessionKind === "recovery") redirect("/recover");
  return { db, viewer };
}

/** For admin pages. To anyone who is not on the team, they do not exist. */
export async function requireTeam(from = "/admin", role: Role = "admin"): Promise<Signed> {
  const signed = await requireMember(from);
  if (signed.viewer.role === "member") notFound();
  if (role === "owner" && signed.viewer.role !== "owner") notFound();
  if (!verifiedWithin(signed.viewer, TEAM_MINUTES)) {
    redirect(`/confirm?next=${encodeURIComponent(from)}`);
  }
  return signed;
}

/* ───────────── Starting and ending a session in this browser ───────────── */

/** Tells two accounts apart and says nothing about either: see src/lib/account/opened.ts. */
export function accountTag(userId: string): string {
  return hash(`account:${userId}`).slice(0, 16);
}

export async function startBrowserSession(
  db: Database,
  userId: string,
  kind: "full" | "recovery",
  passkeyId: string | null,
): Promise<void> {
  const jar = await cookies();
  // A browser holds one session at a time: whatever was here before ends.
  const previous = jar.get(COOKIE)?.value;
  if (previous) await endSession(db, previous);

  const { token, expiresAt } = await openSession(db, userId, {
    kind,
    passkeyId,
    agent: await deviceName(),
  });
  const shared = { path: "/", sameSite: "lax", secure: secureCookies(), expires: expiresAt } as const;
  jar.set(COOKIE, token, { ...shared, httpOnly: true });
  if (kind === "full") {
    jar.set(SIGNED_IN_HINT, accountTag(userId), { ...shared, maxAge: SESSION_DAYS * 86_400 });
  } else {
    forgetHint(jar);
  }
}

function forgetHint(jar: Awaited<ReturnType<typeof cookies>>): void {
  jar.set(SIGNED_IN_HINT, "", { path: "/", sameSite: "lax", secure: secureCookies(), maxAge: 0 });
}

/** Signs this browser out, even while the database cannot be reached. */
export async function endBrowserSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  try {
    const db = token ? await database() : null;
    if (token && db) await endSession(db, token);
  } catch (failure) {
    // The browser forgets its token below, and what is left ends by itself.
    console.error(`A session was not ended in the database (${describe(failure)})`);
  }
  // Deleted with the attributes it was set with, or the browser keeps a __Host- cookie.
  jar.set(COOKIE, "", { path: "/", sameSite: "lax", secure: secureCookies(), httpOnly: true, maxAge: 0 });
  forgetHint(jar);
}

/* ───────────── About the request ───────────── */

/** Where passkeys are used on this deployment. */
export async function currentSite(): Promise<AuthSite> {
  return authSite((await headers()).get("host"));
}

/** The address to count attempts by. Vercel sets this header itself, so a visitor cannot choose it. */
export async function clientAddress(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for") ?? "";
  return network(forwarded.split(",")[0]) || "local";
}

/** A plain name for the device, for the list of sessions: "Safari on iPhone". */
export async function deviceName(): Promise<string> {
  const agent = (await headers()).get("user-agent") ?? "";
  const browser = /Edg\//.test(agent)
    ? "Edge"
    : /OPR\//.test(agent)
      ? "Opera"
      : /Firefox\/|FxiOS\//.test(agent)
        ? "Firefox"
        : /Chrome\/|CriOS\//.test(agent)
          ? "Chrome"
          : /Safari\//.test(agent)
            ? "Safari"
            : "";
  const system = /iPhone/.test(agent)
    ? "iPhone"
    : /iPad/.test(agent)
      ? "iPad"
      : /Android/.test(agent)
        ? "Android"
        : /Windows/.test(agent)
          ? "Windows"
          : /Macintosh/.test(agent)
            ? "Mac"
            : /Linux|CrOS/.test(agent)
              ? "Linux"
              : "";
  if (browser && system) return `${browser} on ${system}`;
  return browser || system || "Unknown device";
}
