import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { OwnPage } from "@/components/account/OwnPage";
import { PortalShell } from "@/components/portal/PortalShell";
import { SectionNav } from "@/components/portal/SectionNav";
import { SignOutButton } from "@/components/portal/SignOutButton";
import { MotionSwitch } from "@/components/site/MotionToggle";
import { readWaiting } from "@/server/core/member";
import { database } from "@/server/database";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = {
  title: { default: "Your portal", template: "%s — Cryspar" },
  robots: { index: false, follow: false },
};

/*
 * The frame only looks who is there. Sending someone to sign in is left to
 * the page, which knows where they wanted to go.
 */

async function Who() {
  const viewer = await getViewer();
  if (!viewer) return null;
  return (
    <>
      <p className="type-h4 line-clamp-2 wrap-anywhere text-abyss">{viewer.name}</p>
      <p className="type-small tabular text-fathom">{viewer.reference}</p>
    </>
  );
}

/** Messages waiting and documents to review, beside their sections. */
async function Nav() {
  const viewer = await getViewer();
  const db = viewer ? await database() : null;
  if (!viewer || !db) return <SectionNav name="portal" />;
  const { unread, documentsToReview } = await readWaiting(db, viewer.id);
  return (
    <SectionNav
      name="portal"
      counts={{ "/portal/messages": unread, "/portal/documents": documentsToReview }}
    />
  );
}

/** For Cryspar's own team, who have a portal of their own beside this one. */
async function TeamLink() {
  const viewer = await getViewer();
  if (!viewer || viewer.role === "member") return null;
  return (
    <Link href="/admin" className="link type-small inline-flex min-h-11 items-center text-abyss">
      Admin portal
    </Link>
  );
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <OwnPage />
      <PortalShell
        label="Member portal"
        who={
          <Suspense fallback={<div className="h-[3.1rem]" />}>
            <Who />
          </Suspense>
        }
        nav={
          // The outer boundary is for pages whose address is only known when they are asked for.
          <Suspense>
            <Suspense fallback={<SectionNav name="portal" />}>
              <Nav />
            </Suspense>
          </Suspense>
        }
        foot={
          <div className="flex flex-wrap items-center gap-x-2">
            <SignOutButton />
            <MotionSwitch />
            <Suspense>
              <TeamLink />
            </Suspense>
          </div>
        }
      >
        {children}
      </PortalShell>
    </>
  );
}
