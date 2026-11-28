import type { Metadata } from "next";
import { DocumentList } from "@/components/portal/documents";
import { PageHeader } from "@/components/portal/primitives";

export const metadata: Metadata = {
  title: "Documents",
};

export default function DocumentsPage() {
  return (
    <>
      <PageHeader title="Documents">
        Where each of your documents stands, and who holds the signed original. Two are waiting
        on you or your counsel.
      </PageHeader>
      <DocumentList />
    </>
  );
}
