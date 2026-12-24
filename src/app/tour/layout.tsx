import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { TourActions } from "@/components/portal/actions";
import { PortalShell } from "@/components/portal/PortalShell";
import { SectionNav } from "@/components/portal/SectionNav";
import { MotionSwitch } from "@/components/site/MotionToggle";
import { ButtonLink } from "@/components/ui";
import { site } from "@/content/site";
import { sample } from "@/lib/account/sample";
import { accountsOpen } from "@/server/env";

export const metadata: Metadata = {
  title: { default: "A tour of the member portal", template: "%s — Cryspar" },
  description: "A tour of the Cryspar member portal, with invented people.",
  robots: { index: false, follow: false },
};

const { viewer, overview } = sample;

/** The way to begin, or a conversation where accounts are not open yet. The pane is narrow, so both are short. */
function begin() {
  return accountsOpen()
    ? { href: "/sign-up", label: "Create your account" }
    : { href: site.consultation.href, label: "Request a consultation" };
}

export default function TourLayout({ children }: { children: ReactNode }) {
  const { href, label } = begin();
  return (
    <TourActions>
      <PortalShell
        label="Tour of the member portal"
        who={
          <>
            <p className="type-h4 text-abyss">{viewer.name}</p>
            <p className="type-small text-fathom">The member in this tour</p>
          </>
        }
        nav={
          <Suspense>
            <SectionNav
              name="tour"
              counts={{
                "/tour/messages": overview.unread,
                "/tour/documents": overview.documentsToReview,
              }}
            />
          </Suspense>
        }
        foot={
          <div className="type-small text-fathom">
            <p>Everyone here is invented, and nothing you change is saved.</p>
            <ButtonLink href={href} variant="quiet" size="sm" className="mt-3 min-h-11">
              {label}
            </ButtonLink>
            <div className="mt-2 flex flex-wrap items-center gap-x-5">
              <Link href="/" className="link flex min-h-11 items-center text-abyss">
                Back to the website
              </Link>
              <MotionSwitch />
            </div>
          </div>
        }
        strip={
          // In a low window, as on a phone held sideways, the room is worth more. "More" says the same.
          <div className="mx-auto flex max-w-[34rem] flex-wrap items-center justify-between gap-x-4 border-b border-abyss/10 px-5 [@media(height<30rem)]:hidden">
            <p className="type-label text-fathom">A tour, with invented people</p>
            <Link href={href} className="link type-label inline-flex min-h-11 items-center text-abyss">
              {label}
            </Link>
          </div>
        }
      >
        {children}
      </PortalShell>
    </TourActions>
  );
}
