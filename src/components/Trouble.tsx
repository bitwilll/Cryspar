"use client";

import { Button } from "./ui";

/**
 * In a portal, in place of a page that could not be made: the frame around it
 * is still there, and so is everything that was saved.
 */
export function Trouble({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert">
      <h1 className="type-h1 max-w-[16ch]">This page did not open</h1>
      <p className="type-lede mt-4 max-w-[34rem] text-fathom lg:mt-5">
        Something failed on our side. What you had saved is still saved. Try again now, or in a few
        minutes.
      </p>
      <Button onClick={() => retry()} className="mt-7">
        Try again
      </Button>
    </div>
  );
}
