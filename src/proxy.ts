import { type NextRequest, NextResponse } from "next/server";
import { safeNext, SESSION_COOKIE } from "@/lib/account/routes";

/**
 * Sends people who are not signed in to the sign-in page before anything is
 * rendered. This only saves them a flash of an empty page: it looks whether
 * there is a session cookie, not whether it is any good, so it protects
 * nothing. Every page and action checks the session itself
 * (src/server/viewer.ts).
 */
export function proxy(request: NextRequest) {
  const { cookies, method, nextUrl } = request;
  if (cookies.has(`__Host-${SESSION_COOKIE}`) || cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }
  // Only a Server Action is a POST here. It answers for itself, so the page
  // stays as it is and can say what happened to someone's words.
  if (method === "POST") return NextResponse.next();

  const target = new URL("/sign-in", request.url);
  const { pathname, search } = nextUrl;
  // A download shows nothing after signing in, so that one leads back to the page with its button.
  const next = pathname === "/portal/account/export" ? "/portal/account" : pathname + search;
  target.searchParams.set("next", safeNext(next) ?? pathname);
  return NextResponse.redirect(target);
}

export const config = { matcher: ["/portal/:path*", "/admin/:path*", "/welcome"] };
