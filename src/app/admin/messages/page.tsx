import type { Metadata } from "next";
import { MessageDesk } from "@/components/admin/MessageDesk";
import { queryOf } from "@/lib/account/routes";
import { listThreads } from "@/server/core/admin";
import { listMessages } from "@/server/core/member";
import { canTellMembers } from "@/server/delivery";
import { requireTeam } from "@/server/viewer";

export const metadata: Metadata = { title: "Messages" };

export default async function AdminMessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const asked = await searchParams;
  const { db } = await requireTeam(`/admin/messages?${queryOf(asked)}`);
  const threads = await listThreads(db);
  const chosen = threads.find(({ memberId }) => memberId === asked.open);
  const shown = chosen ?? threads.find(({ unread }) => unread > 0);
  return (
    <MessageDesk
      threads={threads}
      chosen={chosen?.memberId ?? null}
      open={
        shown
          ? { memberId: shown.memberId, messages: await listMessages(db, shown.memberId) }
          : null
      }
      emails={canTellMembers()}
    />
  );
}
