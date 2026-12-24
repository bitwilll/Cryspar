import type { ReactNode } from "react";
import { Glass } from "@/components/art/glass/Glass";
import { buttonStyles, TextLink } from "@/components/ui";
import type { PasskeyInfo, SessionInfo, Viewer, Voice } from "@/lib/account/model";
import { PageHeader } from "../primitives";
import { CloseAccount } from "./CloseAccount";
import { Passkeys } from "./Passkeys";
import { Profile } from "./Profile";
import { Recovery } from "./Recovery";
import { Sessions } from "./Sessions";
import { Voices } from "./Voices";

/** The account itself: how it is opened, who is in it, and how to take it all away. */
export function AccountView({
  viewer,
  passkeys,
  recoverySaved,
  sessions,
  voices,
}: {
  viewer: Viewer;
  passkeys: PasskeyInfo[];
  recoverySaved: boolean;
  sessions: SessionInfo[];
  voices: Voice[];
}) {
  return (
    <>
      <div className="mb-10 flow-root lg:mb-14">
        {/* On a phone the glass is as tall as the title beside it, and the words go under both. */}
        <div className="float-right ml-6 w-13 md:w-44 lg:ml-14 lg:w-56">
          <Glass name="passkey" sizes="(min-width: 64rem) 14rem, (min-width: 48rem) 11rem, 4rem" eager />
        </div>
        <PageHeader title="Your account" className="">
          Your face, your fingerprint or your device’s own lock opens it. There is no password for
          anyone to steal.
        </PageHeader>
      </div>

      <Part
        id="profile"
        title="Name and email"
        about={
          <>
            How Cryspar knows you, and where it writes. What you like to be called is on{" "}
            <TextLink href="/portal/plan" className="text-abyss">
              your plan
            </TextLink>
            .
          </>
        }
      >
        <Profile name={viewer.name} email={viewer.email} />
      </Part>

      <Part
        id="passkeys"
        title="Passkeys"
        about="Each one opens this account. With a second one on another device, losing the first never locks you out."
      >
        <Passkeys passkeys={passkeys} />
      </Part>

      <Part
        id="recovery"
        title="Recovery code"
        about="If you lose every passkey, this code opens your account once, so that you can add a new one."
      >
        <Recovery saved={recoverySaved} name={viewer.name} />
      </Part>

      <Part
        id="sessions"
        title="Where you are signed in"
        about="Every browser that has this account open. Each is signed out by itself after two weeks without use, or after thirty days."
      >
        <Sessions sessions={sessions} />
      </Part>

      <Part
        id="voices"
        title="Your words on this website"
        about="Other people wonder what made someone begin. If you would like to tell them, you can do it here. It is unpaid, and entirely up to you."
      >
        <Voices voices={voices} />
      </Part>

      <Part
        id="copy"
        title="A copy of everything"
        about="Your plan, the people you named, your letters, your messages and the rest, in one file that is yours to keep."
      >
        {/* A plain link: the router must never fetch this ahead of time. */}
        <a href="/portal/account/export" className={buttonStyles({ variant: "quiet" })}>
          Download your copy
        </a>
        <p className="type-small mt-3 max-w-[32rem] text-balance text-fathom">
          Your letters are in it word for word, so keep the file where you would keep the letters.
        </p>
      </Part>

      <Part
        id="close"
        title="Close your account"
        about="You can leave whenever you like, without telling anyone why."
      >
        <CloseAccount signed={viewer.stage === "member"} />
      </Part>
    </>
  );
}

/** One part of the page: what it is on the left, what can be done about it on the right. */
function Part({
  id,
  title,
  about,
  children,
}: {
  id: string;
  title: string;
  about: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid scroll-mt-2 gap-x-14 gap-y-6 border-t border-abyss/12 py-10 xl:grid-cols-[18rem_minmax(0,1fr)] lg:py-14"
    >
      <div>
        <h2 id={`${id}-title`} className="type-h3">
          {title}
        </h2>
        <p className="type-body mt-2 max-w-[34rem] text-fathom">{about}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
