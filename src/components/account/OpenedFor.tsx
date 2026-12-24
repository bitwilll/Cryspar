"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isSomeoneElse, openFor } from "@/lib/account/opened";

/**
 * Tells the page whose it is, see src/lib/account/opened.ts. Moving on to
 * another page loads it afresh when somebody else has signed in meanwhile, so
 * that their things never stand in this person's frame.
 */
export function OpenedFor({ account }: { account: string }) {
  const pathname = usePathname();
  useEffect(() => openFor(account), [account]);
  useEffect(() => {
    if (isSomeoneElse()) window.location.reload();
  }, [pathname]);
  return null;
}
