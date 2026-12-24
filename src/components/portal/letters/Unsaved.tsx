"use client";

import type { ReactNode } from "react";
import { Button, buttonStyles } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ActionButton } from "../controls";
import type { Saving } from "../saving/useAutosave";
import type { Elsewhere } from "./useLetter";

type Choice = { label: string; run: () => void };

/**
 * What stands between these words and being saved, and what can be done about
 * it. The words themselves are always still in the window, so it always
 * offers to copy them.
 */
export function Unsaved({
  saving,
  elsewhere,
  choices,
  busy,
  onCopy,
  onSignIn,
  children,
  className,
}: {
  saving: Saving;
  elsewhere: Elsewhere | null;
  choices: { again: () => void; keepThese: () => void; keepThose: () => void; startAnew: () => void };
  busy: boolean;
  onCopy: () => void;
  onSignIn: () => void;
  /** What came of it: "Copied". */
  children: ReactNode;
  className?: string;
}) {
  const { text, first, second } = describe(saving, elsewhere, choices);
  return (
    <div
      className={cn(
        "rounded-xl bg-amber-wash p-4 text-amber-ink shadow-lift ring-1 ring-amber-ink/20 has-[[role=alert]:empty]:sr-only",
        className,
      )}
    >
      <p role="alert" className="type-small">
        {text}
      </p>
      {text ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {first ? (
            <ActionButton size="sm" busy={busy} onClick={first.run}>
              {first.label}
            </ActionButton>
          ) : null}
          {second ? (
            <ActionButton size="sm" variant="quiet" busy={busy} onClick={second.run}>
              {second.label}
            </ActionButton>
          ) : null}
          {saving.state === "signed-out" ? (
            <a
              href={saving.someoneElse ? "/portal/account" : "/sign-in"}
              target="_blank"
              onClick={onSignIn}
              className={buttonStyles({ size: "sm", className: "min-h-11" })}
            >
              {saving.someoneElse ? "Open the other account" : "Sign in again in a new tab"}
            </a>
          ) : null}
          <Button size="sm" variant="quiet" className="min-h-11" onClick={onCopy}>
            Copy your letter
          </Button>
          {children}
        </div>
      ) : null}
    </div>
  );
}

function describe(
  saving: Saving,
  elsewhere: Elsewhere | null,
  { again, keepThese, keepThose, startAnew }: Parameters<typeof Unsaved>[0]["choices"],
): { text: string | null; first?: Choice; second?: Choice } {
  if (elsewhere?.done === "changed") {
    return {
      text: "This letter was also changed in another window. Nothing more is saved until you choose which one to keep.",
      first: { label: "Keep this one", run: keepThese },
      second: { label: "Use the other one", run: keepThose },
    };
  }
  if (elsewhere?.done === "sealed") {
    return {
      text: "This letter was sealed in another window. What you wrote after that is only here.",
      first: { label: "Open it and keep this", run: keepThese },
      second: { label: "Leave it as it was sealed", run: keepThose },
    };
  }
  if (elsewhere?.done === "removed") {
    return {
      text: "This letter is no longer in your account. Its words are only in this window now.",
      first: { label: "Keep it as a new letter", run: startAnew },
    };
  }
  switch (saving.state) {
    case "unreachable":
      return {
        text: "Not saved yet: the server cannot be reached. Your words stay in this window, and we keep trying.",
      };
    case "outdated":
      return {
        text: "The site was updated while this letter was open, so this page can no longer save it. Copy it to be safe, then reload the page: your words come back with it.",
      };
    case "signed-out":
      return {
        text: saving.someoneElse
          ? "Another account is signed in to this browser now, so your last words are not saved. They stay in this window. Sign out of the other account, sign in again with yours, come back to this one, and they are saved."
          : "You have been signed out, so your last words are not saved. They stay in this window. Sign in again, come back to this one, and they are saved.",
      };
    case "refused":
      return {
        text: `${saving.error} It is all still in this window.`,
        first: { label: "Try again", run: again },
      };
    default:
      return { text: null };
  }
}
