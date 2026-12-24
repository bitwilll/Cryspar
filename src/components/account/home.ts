import type { Viewer } from "@/lib/account/model";

/** Where someone who is signed in belongs. The same answer signing in gives (src/server/actions/auth.ts). */
export function homeOf({ role, onboarded }: Pick<Viewer, "role" | "onboarded">): string {
  if (role !== "member") return "/admin";
  return onboarded ? "/portal" : "/welcome";
}

/** What a button says while the page at this address is loading. */
export function opening(path: string): string {
  if (path.startsWith("/invite/")) return "Opening your invitation";
  return path.startsWith("/welcome") ? "Opening your plan" : "Opening your portal";
}
