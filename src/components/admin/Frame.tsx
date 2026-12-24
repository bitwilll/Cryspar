import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { PortalShell } from "@/components/portal/PortalShell";
import { SectionNav } from "@/components/portal/SectionNav";
import { SignOutButton } from "@/components/portal/SignOutButton";
import { MotionSwitch } from "@/components/site/MotionToggle";
import type { Role } from "@/lib/account/model";
import { readAdminOverview } from "@/server/core/admin";
import { requireTeam } from "@/server/viewer";
import styles from "./frame.module.css";
import { ROLES } from "./words";

/** The sections, with a number beside each one where somebody waits. */
async function Nav() {
  const { db } = await requireTeam();
  const { newConsultations, unreadThreads, voicesWaiting } = await readAdminOverview(db);
  return (
    <SectionNav
      name="admin"
      counts={{
        "/admin/consultations": newConsultations,
        "/admin/messages": unreadThreads,
        "/admin/voices": voicesWaiting,
      }}
    />
  );
}

/** The frame around the admin portal, for someone who is on the team. */
export function Frame({ name, role, children }: { name: string; role: Role; children: ReactNode }) {
  const way = "link flex min-h-11 items-center lg:min-h-9";
  return (
    <div className={styles.deep} data-frame>
      <PortalShell
        label="Admin portal"
        who={
          <>
            <p className="type-h4">Admin portal</p>
            <p className="type-small mt-0.5 wrap-anywhere text-fathom">
              {name}, {ROLES[role].label.toLowerCase()}
            </p>
          </>
        }
        // In much larger letters it stays beside the logo. The list of all sections has the name in full size.
        corner={<p className="type-small text-right text-[min(0.9375rem,4vw)]!">Admin portal</p>}
        nav={
          <Suspense fallback={<SectionNav name="admin" />}>
            <Nav />
          </Suspense>
        }
        foot={
          <div className="on-deep type-small">
            <div className="flex flex-wrap gap-x-5">
              <Link href="/portal" className={way}>
                Your own portal
              </Link>
              <Link href="/" className={way}>
                The website
              </Link>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2">
              <SignOutButton />
              <MotionSwitch />
            </div>
          </div>
        }
      >
        {children}
      </PortalShell>
    </div>
  );
}
