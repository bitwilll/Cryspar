"use client";

import { Fragment, type ReactNode } from "react";
import { usePreviewEpoch } from "@/lib/portal/stores";

/**
 * Remounts what it wraps each time the preview is reset, so drafts, open
 * forms and filters go back to the start together with the saved changes.
 */
export function ResetBoundary({ children }: { children: ReactNode }) {
  const epoch = usePreviewEpoch();
  return <Fragment key={epoch}>{children}</Fragment>;
}
