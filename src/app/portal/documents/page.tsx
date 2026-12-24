import type { Metadata } from "next";
import { DocumentsView } from "@/components/portal/documents/DocumentsView";
import { standingOf } from "@/components/portal/messages/standing";
import { listDocuments, readOverview } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "Documents" };

export default async function DocumentsPage() {
  const { db, viewer } = await requireMember("/portal/documents");
  const documents = await listDocuments(db, viewer.id);
  // An empty page offers the consultation instead, and has to know where it stands.
  const asked = documents.length === 0 && standingOf(await readOverview(db, viewer.id)) !== null;
  return <DocumentsView base="/portal" documents={documents} asked={asked} />;
}
