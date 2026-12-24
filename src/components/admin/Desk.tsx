"use client";

import Link from "next/link";
import { type KeyboardEvent, type ReactNode, type RefObject, useId } from "react";
import { buttonStyles } from "@/components/ui";
import { cn } from "@/lib/cn";
import { wayRuleStyles, wayStyles } from "./ways";
import { When } from "./When";

/*
 * A list, and beside it the entry that is open: how the team works through
 * what comes in. On wide screens both stand side by side, and moving through
 * the list opens each entry in turn. On narrow ones an open entry takes the
 * place of the list. The `xl:` classes and isWide() name the same width.
 */

export type DeskEntry = {
  id: string;
  name: string;
  at: string;
  /** A second line: what it is about, or how it begins. */
  line?: string;
  /** Something to notice beside the name. */
  mark?: ReactNode;
};

/** The head of what is open: who it is, and the way to their file. The name can take the focus. */
export function OpenHead({
  id,
  name,
  memberId,
  children,
}: {
  id?: string;
  name: string;
  /** Without an account there is no file. */
  memberId: string | null;
  children: ReactNode;
}) {
  return (
    // The first row is as tall with the way to their file as without it, so names stay in one place.
    <div className="grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[minmax(2.5rem,auto)] items-center gap-x-6">
      <h2 id={id} tabIndex={-1} className="type-h3 outline-none wrap-anywhere">
        {name}
      </h2>
      {memberId ? (
        <Link
          href={`/admin/members/${memberId}`}
          className={buttonStyles({ variant: "quiet", size: "sm", className: "min-h-11 lg:min-h-10" })}
        >
          Open their file
        </Link>
      ) : null}
      <p className="type-small col-span-full mt-0.5 wrap-anywhere text-fathom">{children}</p>
    </div>
  );
}

export function isWide(): boolean {
  return window.matchMedia("(min-width: 80rem)").matches;
}

/** Takes the reader to the beginning of what has just been opened. */
export function goToOpen(pane: HTMLElement | null) {
  if (!pane) return;
  pane.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  if (!isWide()) window.scrollTo(0, 0);
  else if (pane.getBoundingClientRect().top < 0) pane.scrollIntoView();
}

/** Takes the reader back to an entry in the list, or to the list when it has gone. */
export function goToList(list: HTMLElement | null, id?: string | null) {
  const entries = [...(list?.querySelectorAll<HTMLElement>("[role=option]") ?? [])];
  (entries.find(({ dataset }) => dataset.id === id) ?? entries[0])?.focus();
}

const STEPS: Record<string, (at: number, last: number) => number> = {
  ArrowDown: (at, last) => Math.min(at + 1, last),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_, last) => last,
};

export function Desk({
  label,
  back,
  groups,
  open,
  chosen,
  onOpen,
  onBack,
  listRef,
  paneRef,
  busy = false,
  children,
}: {
  /** What the list holds. */
  label: string;
  /** The way back to the list on narrow screens, e.g. "All requests". */
  back: string;
  groups: Array<{ title?: string; entries: DeskEntry[] }>;
  /** The entry that is open. */
  open: string | undefined;
  /** Whether someone opened it. An entry nobody chose is only there on wide screens. */
  chosen: boolean;
  /** `enter` when the reader goes on to the entry, and not only past it. */
  onOpen: (id: string, enter: boolean) => void;
  onBack: () => void;
  listRef: RefObject<HTMLDivElement | null>;
  paneRef: RefObject<HTMLDivElement | null>;
  /** What is open is still on its way. */
  busy?: boolean;
  /** The open entry. It begins with an h2 that can take the focus. */
  children: ReactNode;
}) {
  const id = useId();
  const first = groups.flatMap(({ entries }) => entries)[0]?.id;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const entries = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=option]")];
    const at = entries.findIndex((entry) => entry === document.activeElement);
    const entry = entries[at];
    const step = STEPS[event.key];
    if (step) {
      event.preventDefault();
      const next = entries[step(at, entries.length - 1)];
      if (!next || next === entry) return;
      next.focus();
      if (isWide() && next.dataset.id) onOpen(next.dataset.id, false);
    } else if (entry?.dataset.id && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onOpen(entry.dataset.id, true);
    }
  }

  return (
    <div className="xl:grid xl:grid-cols-[20rem_minmax(0,1fr)] xl:items-start xl:gap-x-12">
      <div className={cn("min-w-0 xl:sticky xl:top-8", chosen && "max-xl:hidden")}>
        <div
          ref={listRef}
          role="listbox"
          aria-label={label}
          aria-describedby={`${id}-keys`}
          onKeyDown={onKeyDown}
          // The room around the rows is for the shadow of the open one, which a scrolling box would cut off.
          // A list that goes on fades into that room instead of ending in the middle of a line.
          className="grid gap-6 xl:-mx-6 xl:-mb-4 xl:max-h-[calc(100dvh-7rem)] xl:scroll-pb-10 xl:overflow-y-auto xl:overscroll-contain xl:px-6 xl:pt-1 xl:pb-10 xl:mask-b-from-[calc(100%-2.5rem)]"
        >
          {groups.map(({ title, entries }, group) => (
            <div
              key={title ?? group}
              role={title ? "group" : "presentation"}
              aria-labelledby={title ? `${id}-${group}` : undefined}
              className="min-w-0"
            >
              {title ? (
                <p id={`${id}-${group}`} className="type-h4 pb-2 xl:pt-3.25">
                  {title}
                </p>
              ) : null}
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  role="option"
                  data-id={entry.id}
                  aria-selected={entry.id === open}
                  tabIndex={entry.id === (open ?? first) ? 0 : -1}
                  onClick={() => onOpen(entry.id, true)}
                  className={cn(
                    wayStyles,
                    wayRuleStyles,
                    "grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3 focus-visible:-outline-offset-2",
                    // Beside what is open, the light around one row is enough to tell them apart.
                    "xl:before:hidden xl:aria-selected:bg-white xl:aria-selected:shadow-lift",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5 font-medium text-abyss">
                    <span className="line-clamp-2 wrap-anywhere">{entry.name}</span>
                    {entry.mark}
                  </span>
                  <When at={entry.at} show="since" className="type-small text-fathom" />
                  {entry.line ? (
                    <span className="type-small col-span-2 line-clamp-2 wrap-anywhere text-fathom">
                      {entry.line}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>
        <p id={`${id}-keys`} className="type-label mt-4 font-normal text-fathom max-xl:sr-only pointer-coarse:sr-only">
          Arrow keys move through the list. Enter goes to what is open, and Escape comes back.
        </p>
      </div>

      {/* Escape anywhere in the open entry leads back to its place in the list. */}
      <div
        ref={paneRef}
        aria-busy={busy || undefined}
        onKeyDown={(event) => {
          if (event.key === "Escape") onBack();
        }}
        // The offset puts the open name on one line with the beginning of the list.
        className={cn("min-w-0 scroll-mt-8 xl:pt-2.25", !chosen && "max-xl:hidden")}
      >
        <button
          type="button"
          onClick={onBack}
          className="link type-small mb-5 inline-flex min-h-11 items-center text-tide-deep xl:hidden"
        >
          {back}
        </button>
        {children}
      </div>
    </div>
  );
}
