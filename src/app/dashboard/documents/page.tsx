import type { Metadata } from "next";
import { DocumentShelf } from "@/components/art/portal/DocumentShelf";
import { DocumentList } from "@/components/portal/documents";
import { PageHeader } from "@/components/portal/primitives";
import { documents } from "@/lib/portal/sample";

export const metadata: Metadata = {
  title: "Documents",
};

export default function DocumentsPage() {
  return (
    <>
      <PageHeader
        title="Documents"
        art={<DocumentShelf waiting={documents.map((document) => document.needsAttention)} play />}
      >
        Where each of your documents stands, and who holds the signed original. Two are waiting
        on you or your counsel.
      </PageHeader>
      <DocumentList />
    </>
  );
}
