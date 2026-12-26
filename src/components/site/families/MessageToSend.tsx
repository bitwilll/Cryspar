"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";
import { cn } from "@/lib/cn";

const never = () => () => {};

/**
 * A message to send to someone, whole and readable as it stands, with the
 * address of the part of the page written for them. The button copies it, and
 * is only there where it can.
 */
export function MessageToSend({
  message,
  address,
  className,
}: {
  message: FamiliesContent["talking"]["message"];
  address: string;
  className?: string;
}) {
  const [outcome, setOutcome] = useState<string | null>(null);
  const canCopy = useSyncExternalStore(never, () => "clipboard" in navigator, () => false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${message.text} ${address}`);
      setOutcome(message.done);
    } catch {
      setOutcome("Your browser did not allow it. Select the words above and copy them.");
    }
  }

  return (
    <div className={cn("max-w-[42rem] border-t border-white/25 pt-9", className)}>
      <h3 className="type-h3">{message.title}</h3>
      <p className="type-lede mt-5 text-white">
        {message.text} <span className="hyphens-none break-words text-sky">{address.replace(/^https?:\/\//, "")}</span>
      </p>
      <div className="mt-7 flex min-h-12 flex-wrap items-center gap-x-6 gap-y-3">
        {canCopy ? (
          <Button variant="on-deep" className="print:hidden" onClick={copy}>
            {message.action}
          </Button>
        ) : null}
        <p role="status" className="text-sky">
          {outcome}
        </p>
      </div>
    </div>
  );
}
