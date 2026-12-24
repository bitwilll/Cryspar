import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountsClosed } from "@/components/account/AccountsClosed";
import { JoinTeam } from "@/components/account/JoinTeam";
import { OwnPage } from "@/components/account/OwnPage";
import { Door, Lede, mainStyles, Title, WayLink } from "@/components/account/parts";
import { Steady } from "@/components/account/Steady";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/cn";
import { readInvite } from "@/server/core/admin";
import { database } from "@/server/database";
import { accountsOpen } from "@/server/env";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = {
  title: "Join Cryspar’s team",
  robots: { index: false, follow: false },
};

const INVITED = "You are invited to the team.";
const WORK = {
  admin: "As an admin you answer members, look after their plans and follow up on consultations.",
  owner:
    "As an owner you do what an admin does, and you also decide who is on the team.",
} as const;

async function Invitation({ params }: Pick<PageProps<"/invite/[token]">, "params">) {
  const { token } = await params;
  const [viewer, db] = await Promise.all([getViewer(), database()]);
  const invite = db ? await readInvite(db, token) : null;
  const signedIn = viewer?.sessionKind === "full" ? viewer : null;
  const role = invite?.role === "owner" ? "owner" : "admin";

  // An owner already has every role there is, and an admin has this one.
  if (signedIn && signedIn.role !== "member" && (signedIn.role === "owner" || !invite || role === "admin")) {
    return (
      <>
        <Title>You are on the team.</Title>
        <Lede>There is nothing left to accept. The admin portal is open to you.</Lede>
        <ButtonLink href="/admin" className={cn(mainStyles, "mt-9")}>
          Open the admin portal
        </ButtonLink>
      </>
    );
  }

  if (!invite) {
    return (
      <>
        <Title>This invitation has ended.</Title>
        <Lede>
          It has been used or withdrawn, or it is more than three days old. Ask the person who sent
          it to you for a new one.
        </Lede>
        <p className="mt-7">
          <WayLink href={signedIn ? "/portal" : "/"}>
            {signedIn ? "Open your own portal" : "Go to the Cryspar home page"}
          </WayLink>
        </p>
      </>
    );
  }

  if (signedIn) {
    return (
      <>
        <Title>{INVITED}</Title>
        <Lede>
          You are signed in as {signedIn.name}. {WORK[role]}
        </Lede>
        <JoinTeam token={token} name={signedIn.name} />
      </>
    );
  }

  const here = encodeURIComponent(`/invite/${token}`);
  return (
    <>
      <Title>{INVITED}</Title>
      <Lede>
        Someone at Cryspar has asked you to join them. {WORK[role]} You need an account first, and
        then you come straight back here.
      </Lede>
      <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
        <ButtonLink href={`/sign-up?next=${here}`} className={mainStyles}>
          Create your account
        </ButtonLink>
        <WayLink href={`/sign-in?next=${here}`}>Sign in with your passkey</WayLink>
      </div>
    </>
  );
}

export default function InvitePage({ params }: PageProps<"/invite/[token]">) {
  if (!accountsOpen()) return <AccountsClosed />;
  return (
    <Door>
      <OwnPage />
      <Suspense fallback={<Steady />}>
        <Invitation params={params} />
      </Suspense>
    </Door>
  );
}
