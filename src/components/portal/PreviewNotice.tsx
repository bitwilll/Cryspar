"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { resetPreview } from "@/lib/portal/stores";
import { ConfirmButton, StatusMessage, useNotice } from "./controls";

/**
 * Says plainly that this is a preview, and offers the way back to the start.
 * Sits at the foot of the rail on large screens and at the foot of the page
 * on small ones.
 */
export function PreviewNotice({ id, className }: { id?: string; className?: string }) {
  const { notice, announce } = useNotice();

  return (
    <section
      id={id}
      aria-label="About this preview"
      className={cn("glass-quiet rounded-[1.25rem] p-5", className)}
    >
      <p className="type-small text-abyss">
        Preview with sample data. Changes are saved only in this browser.
      </p>
      <ConfirmButton
        label="Reset the preview"
        question="Put every page back to the sample data?"
        keepLabel="Keep my changes"
        confirmLabel="Reset the preview"
        onConfirm={() => {
          resetPreview();
          announce("Preview reset");
        }}
        className="mt-4"
      />
      <StatusMessage notice={notice} className="mt-2" />
      <Link
        href="/"
        className="link type-small mt-1 inline-flex min-h-11 items-center text-abyss"
      >
        Back to cryspar.com
      </Link>
    </section>
  );
}
