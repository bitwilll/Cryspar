import { OverviewView } from "@/components/portal/overview/OverviewView";
import {
  listDocuments,
  listLetters,
  listMessages,
  listPeople,
  readOverview,
} from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export default async function OverviewPage() {
  const { db, viewer } = await requireMember("/portal");
  const [overview, people, letters, documents, messages] = await Promise.all([
    readOverview(db, viewer.id),
    listPeople(db, viewer.id),
    listLetters(db, viewer.id),
    listDocuments(db, viewer.id),
    listMessages(db, viewer.id),
  ]);
  return (
    <OverviewView
      base="/portal"
      viewer={viewer}
      overview={overview}
      people={people}
      letters={letters}
      documents={documents}
      messages={messages}
    />
  );
}
