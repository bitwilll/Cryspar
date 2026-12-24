import type { Metadata } from "next";
import { AccountView } from "@/components/portal/account/AccountView";
import { readOverview } from "@/server/core/member";
import { listPasskeys } from "@/server/core/passkeys";
import { listSessions } from "@/server/core/sessions";
import { listOwnVoices } from "@/server/core/voices";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage() {
  const { db, viewer } = await requireMember("/portal/account");
  const [passkeys, sessions, voices, { own }] = await Promise.all([
    listPasskeys(db, viewer.id, viewer.passkeyId),
    listSessions(db, viewer.id, viewer.sessionId),
    listOwnVoices(db, viewer.id),
    readOverview(db, viewer.id),
  ]);
  return (
    <AccountView
      viewer={viewer}
      passkeys={passkeys}
      recoverySaved={own.some(({ id, done }) => id === "recovery" && done)}
      sessions={sessions}
      voices={voices}
    />
  );
}
