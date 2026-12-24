import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountsClosed } from "@/components/account/AccountsClosed";
import { GoOn } from "@/components/account/GoOn";
import { Door, Lede, mainStyles, Title } from "@/components/account/parts";
import { ButtonLink } from "@/components/ui";
import { accountsOpen } from "@/server/env";

export const metadata: Metadata = {
  title: "Your account is closed",
  robots: { index: false, follow: false },
};

/** Where someone stands after closing their account (CloseAccount.tsx). Whoever still has one goes on to their portal. */
export default function ClosedPage({ searchParams }: PageProps<"/closed">) {
  if (!accountsOpen()) return <AccountsClosed />;
  return (
    <Door>
      <Suspense>
        <GoOn searchParams={searchParams} />
      </Suspense>
      <Title>Your account is closed.</Title>
      <Lede>
        What was in it is deleted, for good. If a device of yours still lists a passkey for Cryspar,
        you can delete it there; it opens nothing now.
      </Lede>
      <div className="mt-9">
        <ButtonLink href="/" className={mainStyles}>
          Go to the home page
        </ButtonLink>
      </div>
    </Door>
  );
}
