"use client";

import { type ReactNode, useState } from "react";
import { flushSync } from "react-dom";
import { type Problem, ProblemMessage } from "@/components/portal/actions";
import { ActionButton, moveFocus, useOnHide } from "@/components/portal/controls";
import { Button } from "@/components/ui";
import type { MilestoneState } from "@/lib/account/model";
import { cn } from "@/lib/cn";

/**
 * Puts the focus on the first field of a form that just opened, in a choice on
 * what is chosen, and brings all of the form into view, down to its buttons.
 */
export function focusForm(id: string) {
  const form = document.getElementById(id);
  form
    ?.querySelector<HTMLElement>("input:checked, input:not([type=radio]), textarea")
    ?.focus({ preventScroll: true });
  form?.scrollIntoView({ block: "nearest" });
}

/**
 * Rows that open in place to be changed, one at a time. Opening leads into the
 * `RowForm` of the row, closing gives the focus back to `<row>-open`.
 */
export function useOpenRow() {
  const [open, setOpen] = useState<string | null>(null);
  useOnHide(() => setOpen(null));

  function show(row: string) {
    flushSync(() => setOpen(row));
    focusForm(`${row}-form`);
  }

  /** Give another element's id when the row itself will be gone. A row that was opened since stays open. */
  function close(focus = `${open}-open`) {
    flushSync(() => setOpen((now) => (now === open ? null : now)));
    moveFocus(document.getElementById(focus));
  }

  return { open, show, close };
}

/** How many messages of theirs wait: a light beside the name, like the ones beside the sections. */
export function UnreadCount({ count }: { count: number }) {
  return (
    <span className="tabular inline-grid h-5 min-w-5 flex-none place-items-center rounded-full bg-dawn px-1.5 text-[0.8125rem] leading-none font-semibold text-abyss">
      <span>
        {count}
        <span className="sr-only"> {count === 1 ? "message" : "messages"} waiting</span>
      </span>
    </span>
  );
}

/** How far a step has come: an empty ring, a half light, a light. */
export function StepLight({ state, className }: { state: MilestoneState; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-5 flex-none place-items-center overflow-hidden rounded-full border-2",
        state === "todo" ? "border-abyss/35 bg-white/60" : "border-tide bg-white",
        className,
      )}
    >
      {state === "todo" ? null : (
        <span className={cn("absolute inset-0 bg-dawn", state === "underway" && "top-1/2")} />
      )}
    </span>
  );
}

/** Beside something that somebody has begun to change, for as long as only this tab knows of it. */
export function Unsaved({ children = "Not saved" }: { children?: string }) {
  return <span className="type-label flex-none text-amber-ink">{children}</span>;
}

/** Lists of `KeptRow` share this. The rows go by the width of their own list. */
export const keptListStyles = "@container -my-2.5 divide-y divide-abyss/10";

/** One line the team keeps up to date: what it is, how it stands and since when, and the way to change it. */
export function KeptRow({
  row,
  name,
  light,
  standing,
  when,
  unsaved,
  waits,
  onOpen,
  children,
}: {
  /** The row as `useOpenRow` knows it. */
  row: string;
  name: string;
  light?: ReactNode;
  standing: string;
  /** Since when it stands like that, or when it was last changed. */
  when?: ReactNode;
  /** Somebody has begun to change it, and has not saved it. */
  unsaved: boolean;
  /** Another row is being saved, and its form stays open until that is done. */
  waits: boolean;
  onOpen: () => void;
  /** What else there is to say about it. */
  children?: ReactNode;
}) {
  return (
    <li className="flex items-start gap-x-3.5 py-2.5">
      {light}
      <div className="grid min-w-0 flex-1 items-baseline gap-x-5 pt-1 @lg:grid-cols-[minmax(0,1fr)_fit-content(55%)]">
        <p className="text-abyss wrap-anywhere">
          {name}
          {unsaved ? (
            <>
              {" "}
              <Unsaved />
            </>
          ) : null}
        </p>
        <p className="type-small text-fathom wrap-anywhere">
          {when ? (
            <>
              <span className="text-abyss">{standing}</span>, {when}
            </>
          ) : (
            standing
          )}
        </p>
        {children ? (
          <div className="type-small mt-0.5 text-fathom wrap-anywhere @lg:col-span-2">{children}</div>
        ) : null}
      </div>
      <Button
        id={`${row}-open`}
        variant="quiet"
        size="sm"
        aria-disabled={waits || undefined}
        className="min-h-11 flex-none aria-disabled:cursor-progress lg:min-h-9"
        onClick={() => waits || onOpen()}
      >
        Change<span className="sr-only"> {name}</span>
      </Button>
    </li>
  );
}

/** The form of an open row: its fields, and at the foot the way to save or to leave it. Escape leaves it too. */
export function RowForm({
  row,
  label,
  submitLabel = "Save",
  busy,
  problem,
  aside,
  onSubmit,
  onLeave,
  children,
}: {
  /** The row as `useOpenRow` knows it. */
  row: string;
  label: string;
  submitLabel?: string;
  busy: boolean;
  /** Why it was refused, unless a field says so itself. */
  problem: Problem | null;
  /** What else can be done with the row, apart from its form. */
  aside?: ReactNode;
  onSubmit: () => void;
  onLeave: () => void;
  children: ReactNode;
}) {
  return (
    <form
      id={`${row}-form`}
      method="dialog"
      aria-label={label}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !busy) onLeave();
      }}
      className="glass my-3 grid scroll-mb-6 gap-5 rounded-[1.25rem] p-5 sm:p-6"
    >
      {children}
      <div>
        <div className="flex flex-wrap gap-2">
          <ActionButton type="submit" size="sm" className="min-h-11" busy={busy} busyLabel="Saving">
            {submitLabel}
          </ActionButton>
          <ActionButton
            variant="quiet"
            size="sm"
            className="min-h-11"
            busy={busy}
            busyLabel="Cancel"
            onClick={onLeave}
          >
            Cancel
          </ActionButton>
        </div>
        <ProblemMessage problem={problem} className="mt-3" />
      </div>
      {aside ? <div className="border-t border-abyss/12 pt-4">{aside}</div> : null}
    </form>
  );
}
