"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { NOT_SAVED } from "../actions";
import type { Saving } from "./useAutosave";

/**
 * Whether the last change is saved, beside what was changed. The status is
 * always in the page, so that screen readers hear it arrive, and it keeps its
 * words while the next change is on its way: it is read out once a minute at
 * most, not after every pause.
 *
 * When the same thing was changed in another window too, the question which
 * one to keep stands here instead.
 */
export function SaveNote({
  saving,
  rest,
  sharesWait = false,
  choice,
  other,
  className,
}: {
  saving: Saving | null;
  /** What it says before anything has changed. */
  rest?: string;
  /** The shares come to more than a hundred, and only the rest was saved. */
  sharesWait?: boolean;
  choice?: { choose: (which: "this" | "other") => void } | null;
  /** The other window's version, to read before choosing. */
  other?: ReactNode;
  className?: string;
}) {
  const place = useRef<HTMLDivElement>(null);
  const asks = Boolean(choice && saving);

  // It may appear below the screen, or behind the bar of sections on a phone.
  useEffect(() => {
    if (asks) place.current?.scrollIntoView({ block: "nearest" });
  }, [asks]);

  /** The buttons go away with the question, so the focus stays with what it was about. */
  function answer(which: "this" | "other") {
    flushSync(() => choice?.choose(which));
    place.current?.focus();
  }

  const busy = saving?.state === "saving";
  return (
    <div ref={place} tabIndex={-1} className={cn("scroll-my-4 outline-none", className)}>
      {asks ? (
        <div className="max-w-[36rem] rounded-xl bg-amber-wash p-4 text-amber-ink shadow-lift ring-1 ring-amber-ink/20">
          <p role="alert" className="type-small">
            This was also changed in another window. Nothing more is saved until you choose which one to
            keep.
          </p>
          {other}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" className="min-h-11" onClick={() => answer("this")}>
              Keep this one
            </Button>
            <Button size="sm" variant="quiet" className="min-h-11" onClick={() => answer("other")}>
              Use the other one
            </Button>
          </div>
        </div>
      ) : (
        <p className="type-small tabular min-h-6 text-fathom">
          {busy ? "Saving" : saving?.state === "resting" ? rest : null}
          <span role="status" className={busy ? "sr-only" : undefined}>
            {saving ? inWords(saving, sharesWait) : null}
          </span>
        </p>
      )}
    </div>
  );
}

function inWords(saving: Saving, sharesWait: boolean) {
  switch (saving.state) {
    case "saving":
    case "saved":
      if (!saving.at) return null;
      return sharesWait
        ? `Saved at ${saving.at}, except the shares. They are saved once they add up to 100% or less.`
        : `Saved at ${saving.at}`;
    case "tour":
      return NOT_SAVED;
    case "unreachable":
      return "Not saved yet: the server cannot be reached. Your changes stay in this window while we keep trying.";
    case "outdated":
      return "The site was updated while this page was open, so it can no longer save. Copy what you changed last, then reload the page.";
    case "signed-out":
      if (saving.someoneElse) {
        return (
          <>
            Another account is signed in to this browser now, so your last changes are not saved.{" "}
            <a href="/portal/account" target="_blank" className="link text-abyss">
              Open it in a new tab
            </a>
            , sign out of it and in again with yours, then come back to this one.
          </>
        );
      }
      return (
        <>
          You have been signed out, so your last changes are not saved.{" "}
          <a href="/sign-in" target="_blank" className="link text-abyss">
            Sign in again in a new tab
          </a>
          , then come back to this one.
        </>
      );
    case "refused":
      return `${saving.error} Your changes are still in this window.`;
    default:
      return null;
  }
}
