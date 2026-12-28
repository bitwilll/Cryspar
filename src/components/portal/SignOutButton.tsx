"use client";

import { useState } from "react";
import { leaveFor, leaving } from "@/lib/account/load";
import { signOut } from "@/server/actions/auth";
import { ActionButton } from "./controls";

/** Signs out and leaves nothing from the portal in this browser's memory. */
export function SignOutButton({ className }: { className?: string }) {
  const [state, setState] = useState<"in" | "leaving" | "failed">("in");

  async function leave() {
    setState("leaving");
    try {
      await leaving(signOut)();
    } catch {
      // Going home now would look as if it had worked, on a computer they may be about to leave.
      setState("failed");
      return;
    }
    leaveFor("/");
  }

  return (
    <div className={className}>
      <ActionButton variant="quiet" size="sm" busy={state === "leaving"} busyLabel="Signing out" onClick={leave}>
        Sign out
      </ActionButton>
      <p role="alert" className="type-small mt-2 max-w-[17rem] empty:sr-only">
        {state === "failed"
          ? "You are still signed in. Check your connection, reload this page and try again."
          : null}
      </p>
    </div>
  );
}
