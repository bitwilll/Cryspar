"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const LINES = 12;

/** The beginning of a long text, up to a whole word, or all of a short one. */
function beginning(text: string, length: number): string {
  const start = text.slice(0, length).split("\n").slice(0, LINES).join("\n");
  return start === text ? text : `${start.replace(/\s+\S*$/, "").replace(/[\s.,;:–-]+$/, "")}…`;
}

/** What someone wrote, in their own lines. The end of a long text waits until it is asked for. */
export function LongText({
  length = 480,
  className,
  children,
}: {
  /** How many characters show at first. */
  length?: number;
  className?: string;
  children: string;
}) {
  const [open, setOpen] = useState(false);
  const start = beginning(children, length);
  return (
    <>
      <p className={cn("whitespace-pre-line wrap-anywhere", className)}>{open ? children : start}</p>
      {start === children ? null : (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="link type-small inline-flex min-h-11 items-center text-tide-deep lg:min-h-9"
        >
          {open ? "Show less" : "Read all of it"}
        </button>
      )}
    </>
  );
}
