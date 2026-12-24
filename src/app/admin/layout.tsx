import type { Metadata, Viewport } from "next";
import { type ReactNode, Suspense } from "react";
import { OwnPage } from "@/components/account/OwnPage";
import { Frame } from "@/components/admin/Frame";
import { hasOwner } from "@/server/core/admin";
import { database } from "@/server/database";
import { getViewer, TEAM_MINUTES, verifiedWithin } from "@/server/viewer";

export const viewport: Viewport = { themeColor: "#0b3954", colorScheme: "light" };

/** To a member there is nothing here, except while Cryspar has no owner yet: then the setup page may show. */
async function isClosed(): Promise<boolean> {
  const viewer = await getViewer();
  if (viewer?.role !== "member") return false;
  const db = await database();
  return !db || hasOwner(db);
}

/** Every page here has a name of its own, and a member is not told it. */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: (await isClosed())
      ? { default: "Page not found", template: "Page not found — Cryspar" }
      : { default: "Admin portal", template: "%s — Cryspar admin" },
    robots: { index: false, follow: false },
  };
}

/**
 * Only an unlocked session of someone on the team gets the frame. Everyone
 * else is turned away or sent on by the page itself, which knows where they
 * wanted to go.
 */
async function Team({ children }: { children: ReactNode }) {
  const viewer = await getViewer();
  const unlocked =
    viewer &&
    viewer.role !== "member" &&
    viewer.sessionKind !== "recovery" &&
    verifiedWithin(viewer, TEAM_MINUTES);
  if (!unlocked) return children;
  return (
    <Frame name={viewer.name} role={viewer.role}>
      {children}
    </Frame>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <OwnPage />
      <Suspense>
        <Team>{children}</Team>
      </Suspense>
    </>
  );
}
