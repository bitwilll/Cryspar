"use client";

import {
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { Button, Check } from "@/components/ui";
import { cn } from "@/lib/cn";

/*
 * Interactive pieces shared by the portal pages.
 *
 * Focus is always moved from the event handler that caused the change
 * (flushSync, then focus), never from an effect or a ref callback, so nothing
 * steals focus when a page is merely shown again.
 */

/**
 * Run a reset when this part of the page is hidden.
 *
 * With Cache Components, Next.js keeps a page mounted but hidden after you
 * navigate away. Without this, a passing confirmation such as “Letter saved”
 * or a half-answered “Delete this letter?” would still be there on return.
 */
export function useOnHide(onHide: () => void) {
  const latest = useEffectEvent(onHide);
  useLayoutEffect(() => {
    return () => {
      latest();
    };
  }, []);
}

/* ───────────── Fields ───────────── */

/** Text inputs. The ring is dark enough to mark the field’s edge (3:1). */
export const inputStyles =
  "block h-12 w-full min-w-0 rounded-xl bg-white/90 px-4 text-abyss ring-1 ring-inset ring-abyss/55 transition-shadow duration-200 placeholder:text-fathom hover:ring-abyss/80 aria-invalid:ring-2 aria-invalid:ring-rose-ink";

export function Field({
  label,
  htmlFor,
  error,
  errorId,
  className,
  children,
}: {
  label: ReactNode;
  htmlFor: string;
  error?: string | null;
  errorId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="type-label mb-1.5 block text-abyss">
        {label}
      </label>
      {children}
      {error ? (
        <p id={errorId} className="type-label mt-1.5 text-rose-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* ───────────── Segmented choice ───────────── */

export type Choice<T extends string> = {
  value: T;
  label: string;
  /** A count shown after the label, e.g. how many documents match. */
  count?: number;
};

/** One of a few options, as a row of radio buttons that read as a single control. */
export function SegmentedChoice<T extends string>({
  legend,
  showLegend = false,
  options,
  value,
  onChange,
  className,
}: {
  legend: string;
  showLegend?: boolean;
  options: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className={showLegend ? "type-label mb-1.5 text-abyss" : "sr-only"}>{legend}</legend>
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-[1.5rem] bg-abyss/6 p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "relative flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4",
              "text-[0.9375rem] font-medium text-fathom transition-colors duration-200",
              "hover:text-abyss has-checked:bg-white has-checked:text-abyss has-checked:shadow-lift",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tide",
              "forced-colors:has-checked:bg-[color:Highlight] forced-colors:has-checked:text-[color:HighlightText]",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
            {option.count === undefined ? null : <span className="tabular">{option.count}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ───────────── Confirmations ───────────── */

export type Notice = { text: string; nonce: number } | null;

/**
 * A passing confirmation: “Letter saved”, “Heir added”. It stays until the
 * next action replaces it or the page is hidden; nothing disappears on a timer.
 */
export function useNotice() {
  const [notice, setNotice] = useState<Notice>(null);
  useOnHide(() => setNotice(null));

  function announce(text: string) {
    setNotice((previous) => ({ text, nonce: (previous?.nonce ?? 0) + 1 }));
  }

  function clear() {
    setNotice(null);
  }

  return { notice, announce, clear };
}

/** Where a confirmation appears. Always in the page, so screen readers hear it arrive. */
export function StatusMessage({ notice, className }: { notice: Notice; className?: string }) {
  return (
    <p role="status" className={cn("type-small flex min-h-6 items-center text-tide-deep", className)}>
      {notice ? (
        <span
          key={notice.nonce}
          className="inline-flex items-center gap-2 transition-opacity duration-300 ease-calm motion-reduce:transition-none starting:opacity-0"
        >
          <Check />
          {notice.text}
        </span>
      ) : null}
    </p>
  );
}

/**
 * A button that asks before it acts. The first press swaps the button for the
 * question and two answers, with focus on the safe one; Escape keeps things as
 * they are.
 */
export function ConfirmButton({
  label,
  context,
  question,
  confirmLabel,
  keepLabel,
  onConfirm,
  className,
}: {
  /** The resting button, e.g. “Delete”. */
  label: string;
  /** Hidden words that say which thing the button acts on. */
  context?: string;
  question: string;
  confirmLabel: string;
  keepLabel: string;
  /** If this removes the button from the page, move focus somewhere that stays. */
  onConfirm: () => void;
  className?: string;
}) {
  const [asking, setAsking] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const questionId = useId();
  useOnHide(() => setAsking(false));

  function ask() {
    flushSync(() => setAsking(true));
    keepRef.current?.focus();
  }

  function keep() {
    flushSync(() => setAsking(false));
    triggerRef.current?.focus();
  }

  function confirm() {
    flushSync(() => setAsking(false));
    triggerRef.current?.focus();
    onConfirm();
  }

  if (!asking) {
    return (
      <Button
        ref={triggerRef}
        variant="quiet"
        size="sm"
        className={cn("min-h-11", className)}
        onClick={ask}
      >
        {label}
        {context ? <span className="sr-only"> {context}</span> : null}
      </Button>
    );
  }

  return (
    <div
      role="group"
      aria-labelledby={questionId}
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-3", className)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          keep();
        }
      }}
    >
      <p id={questionId} className="type-small min-w-0 break-words text-abyss">
        {question}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button ref={keepRef} variant="quiet" size="sm" className="min-h-11" onClick={keep}>
          {keepLabel}
        </Button>
        <Button size="sm" className="min-h-11" onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}

/* ───────────── Dialog ───────────── */

/**
 * A small modal built on the native dialog element, which brings the focus
 * trap, Escape to close and focus return with it.
 *
 * Open it from an event handler with `dialogRef.current?.showModal()`.
 */
export function PreviewDialog({
  dialogRef,
  title,
  children,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const bodyId = useId();

  // A modal left open inside a hidden page would keep the rest of the portal inert.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, [dialogRef]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[min(31rem,calc(100vw-2rem))] max-w-none overflow-y-auto overscroll-contain",
        "rounded-[1.25rem] bg-white text-abyss shadow-lift backdrop:bg-abyss/35",
        "transition-opacity duration-200 ease-calm motion-reduce:transition-none starting:open:opacity-0",
      )}
      onClick={(event) => {
        // The dialog has no padding of its own, so a click that lands on it is a click on the backdrop.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="p-6 sm:p-8">
        <h2 id={titleId} className="type-h3">
          {title}
        </h2>
        <div id={bodyId} className="mt-3">
          {children}
        </div>
        <div className="mt-7 flex justify-end">
          <Button variant="quiet" onClick={() => dialogRef.current?.close()}>
            Close
          </Button>
        </div>
      </div>
    </dialog>
  );
}
