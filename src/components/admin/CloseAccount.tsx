"use client";

import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { ProblemMessage, useAction } from "@/components/portal/actions";
import { ActionButton, useOnHide } from "@/components/portal/controls";
import { Button } from "@/components/ui";
import { loadAfresh } from "@/lib/account/load";
import { closeMember } from "@/server/actions/admin";
import { focusForm } from "./rows";
import { TextField, useNeeded } from "./TextField";

/**
 * Closing a member's account for them. It cannot be undone, so the owner
 * writes out the member's reference first. Only owners see this.
 */
export function CloseAccount({
  memberId,
  callName,
  reference,
}: {
  memberId: string;
  callName: string;
  reference: string;
}) {
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState("");
  const id = useId();
  const { missing, given } = useNeeded(`Type the reference, ${reference}, to close the account.`);
  const { run, pending, problem, clear } = useAction(closeMember, () => loadAfresh("/admin/members?closed"));
  const mismatch = problem?.field === "reference";

  useOnHide(() => {
    setAsking(false);
    setTyped("");
  });

  function ask() {
    flushSync(() => setAsking(true));
    focusForm(`${id}-form`);
  }

  function keep() {
    clear();
    flushSync(() => {
      setAsking(false);
      setTyped("");
    });
    document.getElementById(`${id}-ask`)?.focus();
  }

  if (!asking) {
    return (
      <Button
        id={`${id}-ask`}
        variant="quiet"
        size="sm"
        className="h-auto min-h-11 max-w-full py-2 whitespace-normal!"
        onClick={ask}
      >
        Close {callName}’s account
      </Button>
    );
  }
  return (
    <form
      id={`${id}-form`}
      method="dialog"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (given(typed)) run(memberId, typed);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !pending) keep();
      }}
      className="glass grid max-w-[34rem] scroll-mb-6 gap-5 rounded-[1.25rem] p-5 sm:p-6"
    >
      <TextField
        id={`${id}-reference`}
        label={`To confirm, type the reference ${reference}`}
        value={typed}
        autoCapitalize="characters"
        spellCheck={false}
        problem={missing ?? (mismatch ? problem : null)}
        onChange={setTyped}
        className="tabular"
      />
      <div>
        <div className="flex flex-wrap gap-2">
          <ActionButton
            variant="quiet"
            size="sm"
            className="min-h-11"
            busy={pending}
            busyLabel="Keep the account"
            onClick={keep}
          >
            Keep the account
          </ActionButton>
          <ActionButton type="submit" size="sm" className="min-h-11" busy={pending} busyLabel="Closing">
            Close it for good
          </ActionButton>
        </div>
        <ProblemMessage problem={mismatch ? null : problem} className="mt-3" />
      </div>
    </form>
  );
}
