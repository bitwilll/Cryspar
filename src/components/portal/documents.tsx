"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button, Status } from "@/components/ui";
import { documents, type PortalDocument } from "@/lib/portal/sample";
import { PreviewDialog, SegmentedChoice } from "./controls";
import { Day } from "./primitives";

type Filter = "all" | "attention";

/** “Cryspar”, “your counsel”, “you”: who holds the original, as it reads mid-sentence. */
function holder(heldBy: string): string {
  if (heldBy === "You") return "you";
  return heldBy.replace(/^Your /, "your ");
}

export function DocumentList() {
  const [filter, setFilter] = useState<Filter>("all");
  const [viewing, setViewing] = useState<PortalDocument | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const attention = documents.filter((document) => document.needsAttention);
  const shown = filter === "all" ? documents : attention;

  function view(document: PortalDocument) {
    flushSync(() => setViewing(document));
    dialogRef.current?.showModal();
  }

  return (
    <>
      <SegmentedChoice<Filter>
        legend="Show"
        options={[
          { value: "all", label: "All", count: documents.length },
          { value: "attention", label: "Needs attention", count: attention.length },
        ]}
        value={filter}
        onChange={setFilter}
      />
      <p role="status" className="sr-only">
        {`Showing ${shown.length} of ${documents.length} documents`}
      </p>

      <section aria-labelledby="documents-heading" className="glass mt-6 rounded-[1.25rem]">
        <h2 id="documents-heading" className="sr-only">
          {filter === "all" ? "All documents" : "Documents that need your attention"}
        </h2>
        {shown.length === 0 ? (
          <p className="type-body p-5 text-abyss sm:p-8">Nothing needs your attention.</p>
        ) : (
          <ul className="divide-y divide-abyss/10">
            {shown.map((document) => (
              <li
                key={document.id}
                className="grid gap-x-6 gap-y-3 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-8 lg:px-10"
              >
                <div className="min-w-0">
                  <p className="type-h4 text-abyss">{document.name}</p>
                  <p className="type-small mt-1 text-fathom">
                    Original held by {holder(document.heldBy)}
                    <span aria-hidden="true"> · </span>
                    <span className="sr-only">, </span>
                    updated <Day day={document.updated} />
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:justify-end">
                  <Status tone={document.tone}>{document.status}</Status>
                  <Button
                    variant="quiet"
                    size="sm"
                    className="min-h-11"
                    onClick={() => view(document)}
                  >
                    View<span className="sr-only"> {document.name}</span>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <PreviewDialog dialogRef={dialogRef} title={viewing?.name ?? "Document"}>
        <p className="type-body text-abyss">Documents are not included in the preview.</p>
        <p className="type-small mt-3 text-fathom">
          In the member portal, this is where you would read and download your copy.
          {viewing ? ` The original is held by ${holder(viewing.heldBy)}.` : null}
        </p>
      </PreviewDialog>
    </>
  );
}
