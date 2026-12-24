import type { ReactNode } from "react";

/** Something more to read, out of the way until someone asks for it. */
export function Fold({ show, hide, children }: { show: string; hide: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="link type-small inline-flex min-h-11 cursor-pointer list-none items-center text-tide-deep lg:min-h-9 [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">{show}</span>
        <span className="hidden group-open:inline">{hide}</span>
      </summary>
      {children}
    </details>
  );
}
