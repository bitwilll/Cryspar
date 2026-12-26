"use client";

import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import type { Result } from "@/lib/account/model";
import { addPasskey, removePasskey, withConfirmation } from "@/lib/account/passkey";
import { cn } from "@/lib/cn";
import {
  closeAccount,
  confirmRecoverySaved,
  createRecoveryCode,
  endOtherSessions,
  renamePasskey,
} from "@/server/actions/auth";
import * as member from "@/server/actions/member";
import { moveFocus, useOnHide } from "./controls";

/*
 * How the portal's views change things.
 *
 * A view never imports a server action. It takes it from usePortalActions(),
 * so the same view serves the member portal, where actions are real, and the
 * tour, where they answer that nothing is saved.
 */

const actions = {
  ...member,
  addPasskey,
  removePasskey,
  renamePasskey,
  createRecoveryCode,
  confirmRecoverySaved,
  endOtherSessions,
  closeAccount,
};

type PortalActions = typeof actions;

export const NOT_SAVED = "This is a tour, so nothing is saved.";

const TOUR: Result<never> = { ok: false, error: NOT_SAVED };

const tourActions = Object.fromEntries(
  Object.keys(actions).map((name) => [name, async () => TOUR]),
) as unknown as PortalActions;

const Context = createContext<{ actions: PortalActions; tour: boolean }>({ actions, tour: false });

/** Wrap the tour's pages in this. */
export function TourActions({ children }: { children: ReactNode }) {
  return <Context value={{ actions: tourActions, tour: true }}>{children}</Context>;
}

export function usePortalActions(): PortalActions {
  return use(Context).actions;
}

/** True in the tour: hide what only makes sense in a real account. */
export function useIsTour(): boolean {
  return use(Context).tour;
}

export type Problem = {
  error: string;
  field?: string;
  /** The session has ended. The page stays, with everything in it, until they have signed in again. */
  signedOut?: boolean;
  /** No answer came, so what was sent may have got there all the same. The server's own refusals change nothing. */
  unanswered?: boolean;
  /** What had the focus when it was asked for, which moveFocus() wants to know. */
  from?: Element | null;
};

/**
 * Runs an action and keeps track of it: `pending` while it runs and until the
 * page shows what it changed, `problem` when it was refused (a sentence to
 * show, and the field it is about). `onDone` comes first, with the answer and
 * with what had the focus when it was asked for, which moveFocus() wants to
 * know. `onRefused` is for whoever stays when the part of the page that asked
 * may be gone by then.
 *
 * It asks for the passkey when the server wants fresh proof. Works with any
 * action that returns a Result, the admin portal's too.
 */
export function useAction<Args extends unknown[], T>(
  action: (...args: Args) => Promise<Result<T>>,
  onDone?: (data: T, from: Element | null) => void,
  onRefused?: (problem: Problem) => void,
) {
  const place = useId();
  const [pending, startTransition] = useTransition();
  const [problem, setProblem] = useState<Problem | null>(null);
  useOnHide(() => setProblem(null));

  function run(...args: Args) {
    setProblem(null);
    const from = document.activeElement;
    startTransition(async () => {
      const result = await withConfirmation(() => action(...args), place);
      if (result.ok) onDone?.(result.data, from);
      else {
        const { error, field, code } = result;
        const refusal = { error, field, signedOut: code === "signed-out", unanswered: code === undefined, from };
        setProblem(refusal);
        onRefused?.(refusal);
      }
    });
  }

  // Refused is over, even while the page is still busy with something else.
  return { run, pending: pending && !problem, problem, clear: () => setProblem(null) };
}

/**
 * The fields of a form, joined with their labels and with a refusal that can
 * be about one of them. The reason then stands under that field, which is
 * marked and takes the focus, unless they have gone on to another field by
 * then. They see the reason all the same. `rest` is the problem when it is
 * about none of them, for ProblemMessage.
 *
 * Give `field(name)` to the input, and `around(name)` to the Field around it.
 */
export function useFields<Name extends string>(problem: Problem | null, names: readonly Name[]) {
  const id = useId();
  const wrong = names.find((name) => name === problem?.field);

  // An answer takes a moment, so what was refused can only be pointed out afterwards.
  useEffect(() => {
    if (!problem || !wrong) return;
    moveFocus(document.getElementById(`${id}-${wrong}`), { from: problem.from });
    document.getElementById(`${id}-${wrong}-error`)?.scrollIntoView({ block: "nearest" });
  }, [problem, wrong, id]);

  return {
    /** `more` is the id of whatever else describes the field. */
    field: (name: Name, more?: string) => ({
      id: `${id}-${name}`,
      name,
      "aria-invalid": wrong === name || undefined,
      "aria-describedby": cn(wrong === name && `${id}-${name}-error`, more) || undefined,
    }),
    around: (name: Name) => ({
      htmlFor: `${id}-${name}`,
      errorId: `${id}-${name}-error`,
      error: wrong === name ? problem?.error : null,
    }),
    rest: wrong ? null : problem,
  };
}

/**
 * Where a refused action says why. Always in the page, so screen readers hear
 * it arrive. It can arrive below the window, or behind the bar of sections on
 * a phone, so the page moves as much as it takes to read it.
 */
export function ProblemMessage({
  problem,
  id,
  className,
}: {
  problem: Problem | null;
  id?: string;
  className?: string;
}) {
  const tour = useIsTour();
  const place = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (problem) place.current?.scrollIntoView({ block: "nearest" });
  }, [problem]);

  return (
    <p
      ref={place}
      id={id}
      role="alert"
      className={cn(
        "type-small scroll-my-4 text-pretty empty:sr-only",
        // In the tour nothing went wrong.
        tour ? "text-abyss" : "text-rose-ink",
        className,
      )}
    >
      {problem?.error}
      {problem?.signedOut ? (
        <>
          {" "}
          <a href="/sign-in" target="_blank" rel="noopener" className="link">
            Open the sign-in page in a new window
          </a>
          , then come back here and try again.
        </>
      ) : null}
    </p>
  );
}
