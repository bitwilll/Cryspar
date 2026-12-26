"use client";

import { createContext, type ReactNode, type RefObject, use, useRef } from "react";
import type { Tier } from "@/content/types";
import { Button } from "@/components/ui";
import type { PlanAnswers, Result } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { useEarly } from "@/lib/early";
import type { LetterDraft, PersonDraft, Saving } from "./saving";

export type Arrangement = Pick<Tier, "id" | "name" | "priceUsd" | "priceIsFrom" | "apart">;
export type Trouble = { error: string; field?: string; signedOut?: boolean };

/** Everything a question can read and do. Welcome.tsx holds it. */
export type Flow = {
  answers: PlanAnswers;
  change: (changes: Partial<PlanAnswers>) => void;
  person: PersonDraft;
  /** The name of whoever is saved as the first to call. Empty when nobody is. */
  named: string;
  describe: (changes: Partial<PersonDraft>) => void;
  letter: LetterDraft;
  write: (changes: Partial<LetterDraft>) => void;
  /** Whether what is being written has arrived. */
  saving: { words: Saving; letter: Saving };
  code: string | null;
  codeKept: boolean;
  showCode: () => void;
  fullName: string;
  tiers: readonly Arrangement[];
  /** What must stand beside a price. */
  terms: string;

  /** Saves, with `save` first if there is something of its own to save, and goes on. */
  onward: (save?: () => Promise<Result<unknown>>) => void;
  keepPerson: () => Promise<Result<unknown>>;
  /** Takes the person off the plan again. */
  dropPerson: () => Promise<Result<unknown>>;
  keepLetter: () => Promise<Result<unknown>>;
  /** Notes that they saved this code. */
  confirmCode: (code: string) => Promise<Result<unknown>>;
  /** Says why there is no going on yet, beside a field if it names one. */
  object: (trouble: Trouble) => void;
  back: (() => void) | null;
  finishLater: () => void;
  /** Whether an answer is being waited for before the page goes on. */
  busy: boolean;
  /** Whether the portal is on its way. The answers hold still then, and the ways on are open. */
  leaving: boolean;
  trouble: Trouble | null;
  heading: RefObject<HTMLHeadingElement | null>;
};

export const FlowContext = createContext<Flow | null>(null);

export function useFlow(): Flow {
  const flow = use(FlowContext);
  if (!flow) throw new Error("useFlow is for the questions inside <Welcome>.");
  return flow;
}

/** The quiet buttons beside the one that goes on. */
export const quietStyles =
  "link inline-flex min-h-11 items-center rounded-md text-left text-[1rem] text-abyss";

/**
 * One question on calm sky: the question itself, a line about it, the answer,
 * and the ways on. Enter continues, because it is a form. A question without
 * an answer can be skipped, and says so for as long as it has none.
 */
export function Question({
  title,
  lede,
  children,
  action = "Continue",
  onContinue,
  canSkip = false,
  skip = "Skip this question",
  onSkip,
  byButtonOnly = false,
}: {
  title: string;
  lede?: ReactNode;
  children?: ReactNode;
  action?: string;
  onContinue: () => void;
  canSkip?: boolean;
  skip?: string;
  /** What skipping does, when it is more than going on. */
  onSkip?: () => void;
  /** Whether only its own button goes on: where Enter pressed twice would pass something nobody has seen. */
  byButtonOnly?: boolean;
}) {
  const { heading, busy, leaving, back, finishLater, onward, trouble } = useFlow();
  const form = useRef<HTMLFormElement>(null);
  useEarly(form);
  return (
    <form
      ref={form}
      method="dialog"
      noValidate
      // Whatever stands here when the page wakes is what they have just written or chosen, all of it (see useEarly).
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy) onContinue();
      }}
      // A new question has the focus on its heading, and Enter goes on from there too.
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.repeat && !byButtonOnly && event.target === heading.current) {
          event.currentTarget.requestSubmit();
        }
      }}
      className="transition duration-300 ease-calm motion-reduce:transition-none starting:translate-y-2 starting:opacity-0"
    >
      <h1
        ref={heading}
        id="question"
        tabIndex={-1}
        className="type-h2 max-w-[42rem] wrap-anywhere text-abyss outline-none"
      >
        {title}
      </h1>
      {lede ? (
        <p id="about-question" className="type-lede mt-3 max-w-[37rem] text-abyss/85">
          {lede}
        </p>
      ) : null}
      {children ? (
        <div inert={leaving} className="mt-7 max-w-[37rem]">
          {children}
        </div>
      ) : null}
      {/* Why there is no going on yet. It fills the space between the answers and the button, so nothing moves. */}
      <p role="alert" className="type-small min-h-11 max-w-[37rem] py-2.5 text-rose-ink">
        {trouble && !trouble.field ? trouble.error : null}
        {trouble?.signedOut ? (
          <>
            {" "}
            <a href="/sign-in" target="_blank" rel="noopener" className="link">
              Open the sign-in page in a new window
            </a>
            , then come back here and continue. What you wrote is still on this page.
          </>
        ) : null}
      </p>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-1">
        {/* It dims only when saving takes long enough to be noticed. */}
        <Button
          type="submit"
          aria-disabled={busy}
          className="h-13 w-full px-9 text-[1.0625rem] aria-disabled:cursor-progress aria-disabled:bg-tide/70 aria-disabled:delay-300 sm:w-auto"
        >
          {action}
        </Button>
        {back ? (
          <button type="button" className={quietStyles} onClick={back}>
            Back
          </button>
        ) : null}
        {canSkip ? (
          <button type="button" className={quietStyles} onClick={onSkip ?? (() => onward())}>
            {skip}
          </button>
        ) : null}
        {/* On wider screens it stands at the top, beside the count. */}
        <button type="button" className={cn(quietStyles, "ml-auto sm:hidden")} onClick={finishLater}>
          Finish later
        </button>
      </div>
    </form>
  );
}
