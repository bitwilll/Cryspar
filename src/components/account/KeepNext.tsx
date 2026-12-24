"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { safeNext } from "@/lib/account/routes";
import { WayLink } from "./parts";

type Props = { href: "/sign-in" | "/sign-up"; children: ReactNode };

function WithNext({ href, children }: Props) {
  const next = safeNext(useSearchParams().get("next"));
  return <WayLink href={next ? `${href}?next=${encodeURIComponent(next)}` : href}>{children}</WayLink>;
}

/** A link between signing in and signing up that remembers where the person was going. */
export function KeepNext(props: Props) {
  return (
    <Suspense fallback={<WayLink {...props} />}>
      <WithNext {...props} />
    </Suspense>
  );
}
