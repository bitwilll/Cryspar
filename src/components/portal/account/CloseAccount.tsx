"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui";
import { leaveFor } from "@/lib/account/load";
import type { Result } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { ProblemMessage, useAction, useFields, usePortalActions } from "../actions";
import { ActionButton, Field, inputStyles, useOnHide } from "../controls";
import { panel } from "../primitives";

const WORDS = "delete my account";

/** Closing for good: what goes, what stays, and the words that do it. */
export function CloseAccount({ signed }: { signed: boolean }) {
  const [asking, setAsking] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const { closeAccount } = usePortalActions();
  const { run, pending, problem, clear } = useAction(
    async (typed: string): Promise<Result> =>
      // A slip of the finger should not cost a passkey prompt. The server checks the words again.
      typed.trim().toLowerCase() === WORDS
        ? closeAccount(typed)
        : { ok: false, error: `Type “${WORDS}” to confirm.`, field: "typed" },
    () => leaveFor("/closed"),
  );
  const { around, field, rest } = useFields(problem, ["typed"]);
  useOnHide(() => setAsking(false));

  function stay() {
    clear();
    flushSync(() => setAsking(false));
    opener.current?.focus();
  }

  if (!asking) {
    return (
      <Button ref={opener} variant="quiet" onClick={() => setAsking(true)}>
        Close my account
      </Button>
    );
  }

  return (
    <form
      method="dialog"
      className={cn(panel, "max-w-[38rem]")}
      onSubmit={(event) => {
        event.preventDefault();
        run(String(new FormData(event.currentTarget).get("typed")));
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !pending) stay();
      }}
    >
      <p className="type-body">Closing the account deletes, at once and for good:</p>
      <ul className="type-body mt-2 list-disc pl-5 marker:text-abyss/40">
        <li>your plan, with your answers, your wishes and your legacy draft</li>
        <li>everyone you have named, and every letter, sealed or open</li>
        <li>your messages, your consultation requests and the list of your documents</li>
        <li>your words on this website</li>
        <li>your passkeys, your recovery code and your reference</li>
      </ul>
      <p className="type-small mt-4 text-pretty text-fathom">
        Backups made by our database provider expire on their own schedule. A consultation request
        that reached Cryspar by email, or that you sent without signing in, stays with us.
        {signed ? " What you have signed stays signed: this closes the portal, not your agreement." : null}{" "}
        You may want to download your copy first.
      </p>
      <Field label={`Type “${WORDS}” to confirm`} {...around("typed")} className="mt-6 max-w-[22rem]">
        <input
          {...field("typed")}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          className={inputStyles}
        />
      </Field>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ActionButton variant="quiet" busy={pending} onClick={stay}>
          Keep my account
        </ActionButton>
        <ActionButton type="submit" busy={pending} busyLabel="Closing">
          Close it for good
        </ActionButton>
      </div>
      <ProblemMessage problem={rest} className="mt-3" />
    </form>
  );
}
