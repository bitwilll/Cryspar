import type { Metadata } from "next";
import { DocumentsView } from "@/components/portal/documents/DocumentsView";
import { sample } from "@/lib/account/sample";

export const metadata: Metadata = { title: "Documents" };

export default function TourDocumentsPage() {
  return <DocumentsView base="/tour" documents={sample.documents} />;
}
