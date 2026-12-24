import type { Metadata } from "next";
import { MessagesView } from "@/components/portal/messages/MessagesView";
import { standingOf } from "@/components/portal/messages/standing";
import { queryOf } from "@/lib/account/routes";
import { listDocuments, listMessages, readOverview } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: PageProps<"/portal/messages">) {
  const asked = await searchParams;
  const { db, viewer } = await requireMember(`/portal/messages?${queryOf(asked)}`);
  // Set when someone comes from a document they want to write about.
  const { about } = asked;
  const [messages, overview, documents] = await Promise.all([
    listMessages(db, viewer.id),
    readOverview(db, viewer.id),
    about ? listDocuments(db, viewer.id) : [],
  ]);
  const { country, interest } = overview.plan.answers;
  return (
    <MessagesView
      messages={messages}
      about={documents.find(({ id }) => id === about)?.name}
      keep="cryspar-letter"
      standing={standingOf(overview)}
      asker={{ name: viewer.name, email: viewer.email, country, interest }}
    />
  );
}
