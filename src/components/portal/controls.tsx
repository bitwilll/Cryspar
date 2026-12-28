"use client";

import {
  type ComponentProps,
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
 * steals focus when a page is merely shown again. When it is an answer that
 * moves it, it goes through moveFocus().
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

/**
 * Moves the focus to where someone goes on once an answer has come. The answer can take its time, and whoever is
 * somewhere else by then stays there: the next letters they type would land in the wrong place. `from` is what had
 * the focus when they asked, `within` the form or the part of the page they asked in. True when it moved.
 */
export function moveFocus(
  to: HTMLElement | null | undefined,
  { from, within, ...options }: FocusOptions & { from?: Element | null; within?: Element | null } = {},
): boolean {
  if (!to) return false;
  const now = document.activeElement;
  // On the page itself, or on a part of it that has this in it, they are nowhere in particular. Safari leaves
  // them there whenever they press a button, so `from` is often the whole page, and being in it says nothing.
  if (now && now !== from && !now.contains(to) && !within?.contains(now)) return false;
  to.focus(options);
  return true;
}

/* ───────────── Fields ───────────── */

/**
 * Text inputs. The ring is dark enough to mark the field’s edge (3:1). High
 * contrast modes draw no rings, so there it has a border instead.
 */
export const inputStyles =
  "block h-12 w-full min-w-0 rounded-xl bg-white/90 px-4 text-abyss ring-1 ring-inset ring-abyss/55 transition-shadow duration-200 placeholder:text-fathom hover:ring-abyss/80 aria-invalid:ring-2 aria-invalid:ring-rose-ink forced-colors:border";

/** Where someone writes at length: as tall as their words, and set like the letters. Goes with `inputStyles`. */
export const pageStyles =
  "h-auto resize-y py-3 font-serif text-[1.1875rem] leading-[1.6] [field-sizing:content]";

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
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

/**
 * What is wrong with what a field says, right under it. It is also said aloud: whoever has gone on to another field
 * by the time the answer comes keeps the focus there. When the page scrolls to it, the field above it comes into view
 * as well. Field has one of its own.
 */
export function FieldError({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children?: string | null;
}) {
  return children ? (
    <p id={id} role="alert" className={cn("type-small mt-1.5 scroll-mt-24 scroll-mb-4 text-pretty text-rose-ink", className)}>
      {children}
    </p>
  ) : null;
}

/**
 * How much still fits in a field that takes no more than `most`. It says so
 * only once that begins to matter. The field is described by it, by its id.
 */
export function RoomLeft({ id, length, most }: { id: string; length: number; most: number }) {
  const left = most - length;
  return (
    <p id={id} className="type-small tabular mt-1.5 text-fathom empty:hidden">
      {left > Math.min(500, most / 5) ? null : `${left} ${left === 1 ? "character" : "characters"} left`}
    </p>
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
  held = false,
  onChange,
  className,
}: {
  legend: string;
  showLegend?: boolean;
  options: readonly Choice<T>[];
  value: T;
  /** What is chosen is being saved, and stays as it is until that is done. */
  held?: boolean;
  onChange: (value: T) => void;
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset aria-disabled={held || undefined} className={cn("min-w-0", className)}>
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
              "forced-colors:has-checked:bg-[color:Highlight] forced-colors:has-checked:text-[color:HighlightText] forced-colors:has-checked:forced-color-adjust-none",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => held || onChange(option.value)}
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

/* ───────────── A question answered by choosing ───────────── */

type Option<T extends string> = { id: T; label: string; hint?: string };

/** One answer to a question, or as many as fit. The chosen ones are lit. */
export function Options<T extends string>({
  legend,
  options,
  chosen,
  several = false,
  short = false,
  onChange,
  className,
}: {
  legend: string;
  options: readonly Option<T>[];
  chosen: readonly T[];
  /** More than one may be chosen. */
  several?: boolean;
  /** Answers of a word or two, which stand side by side. */
  short?: boolean;
  onChange: (chosen: T[]) => void;
  className?: string;
}) {
  const name = useId();

  function choose(id: T, on: boolean) {
    if (!several) onChange([id]);
    else onChange(on ? [...chosen, id] : chosen.filter((other) => other !== id));
  }

  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="type-label mb-2 text-abyss">{legend}</legend>
      {/* The lights stand under the question, and the answer they light reaches out past it. */}
      <div className={cn("-mx-3 gap-1", short ? "flex flex-wrap" : "grid")}>
        {options.map(({ id, label, hint }) => (
          <label
            key={id}
            className={cn(
              "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200",
              "hover:bg-white/60 has-checked:bg-white has-checked:shadow-lift",
            )}
          >
            <Lit
              type={several ? "checkbox" : "radio"}
              name={name}
              value={id}
              checked={chosen.includes(id)}
              onChange={(event) => choose(id, event.target.checked)}
            />
            <span className="min-w-0 leading-6">
              {label}
              {hint ? <span className="type-small block text-fathom">{hint}</span> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A radio button or a tick box that comes on like a light. `className` places it, and must position it. */
export function Lit({ className, ...props }: Omit<ComponentProps<"input">, "type"> & { type: "radio" | "checkbox" }) {
  return (
    <span className={cn("grid size-6 flex-none place-items-center", className ?? "relative")}>
      <input
        // What is lit comes from the page, and never from what a browser remembers of an earlier visit.
        autoComplete="off"
        {...props}
        className={cn(
          "peer absolute inset-0 cursor-pointer appearance-none rounded-full bg-white/90 ring-1 ring-inset ring-abyss/55 hover:ring-abyss/80",
          "transition-[background-color,box-shadow] duration-300 ease-calm motion-reduce:transition-none",
          "checked:bg-dawn checked:shadow-[0_0_1rem_0.25rem_rgb(255_208_143/0.55)] checked:ring-tide",
          "not-checked:aria-invalid:ring-2 not-checked:aria-invalid:ring-rose-ink forced-colors:border",
        )}
      />
      <Check className="pointer-events-none relative opacity-0 transition-opacity duration-200 peer-checked:opacity-100 motion-reduce:transition-none forced-colors:text-[color:CanvasText]" />
    </span>
  );
}

/** Something that is so or is not, with its words beside it. The whole line is the target. */
export function Tick({
  checked,
  onChange,
  className,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 py-2.5 leading-6", className)}>
      <Lit type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="min-w-0">{children}</span>
    </label>
  );
}

/* ───────────── Actions ───────────── */

/**
 * A button that starts an action, and says so while it runs. It is out of use
 * meanwhile without being disabled: a disabled button loses the focus, and
 * whoever uses a keyboard or a screen reader loses their place with it. The
 * small ones are tall enough for a thumb too.
 */
export function ActionButton({
  busy,
  busyLabel,
  className,
  onClick,
  children,
  ...props
}: ComponentProps<typeof Button> & { busy: boolean; busyLabel?: string }) {
  return (
    <Button
      {...props}
      aria-disabled={busy || undefined}
      className={cn("min-h-11 aria-disabled:cursor-progress aria-disabled:opacity-70", className)}
      onClick={(event) => {
        // In a form this also stops a second Enter from sending it again.
        if (busy) event.preventDefault();
        else onClick?.(event);
      }}
    >
      {(busy && busyLabel) || children}
    </Button>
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
          className="inline-flex gap-2 text-pretty transition-opacity duration-300 ease-calm motion-reduce:transition-none starting:opacity-0"
        >
          <Check className="mt-[0.22rem]" />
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
  size = "sm",
  busy = false,
  busyLabel,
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
  /** "sm" in a row of a list, "md" where it stands by itself. */
  size?: "md" | "sm";
  /** While what was confirmed is being done, the resting button waits and says `busyLabel`. */
  busy?: boolean;
  busyLabel?: string;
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
      <ActionButton
        ref={triggerRef}
        variant="quiet"
        size={size}
        className={className}
        busy={busy}
        busyLabel={busyLabel}
        onClick={ask}
      >
        {label}
        {context ? <span className="sr-only"> {context}</span> : null}
      </ActionButton>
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
      <p id={questionId} className="type-small min-w-0 text-balance wrap-anywhere text-abyss">
        {question}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button ref={keepRef} variant="quiet" size={size} className="min-h-11 scroll-my-4" onClick={keep}>
          {keepLabel}
        </Button>
        <Button size={size} className="min-h-11" onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}

/* ───────────── Dialog ───────────── */

/**
 * A small modal built on the native dialog element, which brings the focus
 * trap, Escape to close and focus return with it. What is changed in it counts
 * at once, so there is one button, and it only closes.
 *
 * Open it from an event handler with `dialogRef.current?.showModal()`.
 */
export function Dialog({
  dialogRef,
  title,
  children,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();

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
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[min(31rem,calc(100vw-2rem))] max-w-none overflow-y-auto overscroll-contain",
        "rounded-[1.25rem] bg-white text-abyss shadow-lift backdrop:bg-abyss/35 forced-colors:border",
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
        <div className="mt-5">{children}</div>
        <Button className="mt-7" onClick={() => dialogRef.current?.close()}>
          Done
        </Button>
      </div>
    </dialog>
  );
}
