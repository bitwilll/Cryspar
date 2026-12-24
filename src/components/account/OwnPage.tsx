import { Suspense } from "react";
import { accountTag, getViewer } from "@/server/viewer";
import { OpenedFor } from "./OpenedFor";

async function Own() {
  const viewer = await getViewer();
  return viewer?.sessionKind === "full" ? <OpenedFor account={accountTag(viewer.id)} /> : null;
}

/** Belongs on every page that changes something in an account. */
export function OwnPage() {
  return (
    <Suspense>
      <Own />
    </Suspense>
  );
}
